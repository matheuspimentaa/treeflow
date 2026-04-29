import { isBranchAlreadyCheckedOutError, listBranches, listWorktrees, type WorktreeInfo } from "../git/git.js";
import { createWorktree, removeWorktreeWithOptionalBranch } from "../app/worktree-service.js";
import { loadRepositorySettings, writeDefaultRepositorySettings } from "../config/settings.js";
import { loadUserConfig, recordUpdateCheck, saveUserConfig, shouldCheckForUpdates } from "../config/user-config.js";
import { createI18n, supportedLanguages, type LocaleCode } from "../i18n/i18n.js";
import { fetchLatestVersion, getUpdateNotice } from "../update/update-check.js";
import { openChildShell, openFile, runTerminalCommand } from "../terminal/open.js";
import type { PromptUi } from "../ui/ui.js";
import { ClackUi } from "../ui/clack-ui.js";
import { findRepositoryRoot } from "../config/settings.js";
import { packageName, version } from "../version.js";
import { formatWorktreeLabel } from "../git/git.js";

type MainAction = "create" | "list" | "delete" | "settings" | "exit";
type WorktreeAction = "open" | "remove" | "back";
type SettingsAction = "create" | "open" | "back";

export async function runTui(cwd = process.cwd(), ui: PromptUi = new ClackUi()): Promise<void> {
  const i18n = createI18n(await ensureLanguage(ui));
  ui.intro(i18n.t("main.title"));

  let repoRoot: string;
  try {
    repoRoot = await findRepositoryRoot(cwd);
  } catch {
    ui.error(i18n.t("errors.notGitRepo"));
    ui.outro("Treeflow");
    return;
  }

  const settingsState = await loadRepositorySettings(repoRoot);
  void maybeCheckForUpdates(settingsState.settings.checkForUpdates, ui);

  let running = true;
  while (running) {
    const action = await ui.select<MainAction>(i18n.t("main.title"), [
      { value: "create", label: i18n.t("main.create") },
      { value: "list", label: i18n.t("main.list") },
      { value: "delete", label: i18n.t("main.delete") },
      { value: "settings", label: i18n.t("main.settings") },
      { value: "exit", label: i18n.t("main.exit") }
    ]);

    if (!action || action === "exit") {
      running = false;
    } else if (action === "create") {
      await runCreateFlow({ repoRoot, cwd, ui, locale: i18n.locale });
    } else if (action === "list") {
      await runListFlow({ repoRoot, ui, locale: i18n.locale });
    } else if (action === "delete") {
      await runDeleteFlow({ repoRoot, ui, locale: i18n.locale });
    } else if (action === "settings") {
      await runSettingsFlow({ repoRoot, ui, locale: i18n.locale });
    }
  }

  ui.outro("Treeflow");
}

export async function chooseLanguage(ui: PromptUi): Promise<LocaleCode | null> {
  return ui.select<LocaleCode>("Choose your language / Escolha seu idioma", supportedLanguages.map((language) => ({
    value: language.code,
    label: language.label
  })));
}

export async function ensureLanguage(ui: PromptUi, force = false): Promise<LocaleCode> {
  const userConfig = await loadUserConfig();
  if (!force && userConfig.language) {
    return createI18n(userConfig.language).locale;
  }
  if (!process.stdin.isTTY) {
    return "en";
  }
  const selected = await chooseLanguage(ui);
  const language = selected ?? "en";
  await saveUserConfig({ ...userConfig, language });
  return language;
}

export async function runCreateFlow(options: {
  repoRoot: string;
  cwd: string;
  ui: PromptUi;
  locale: LocaleCode;
}): Promise<void> {
  const i18n = createI18n(options.locale);
  const settingsState = await loadRepositorySettings(options.repoRoot);
  const worktreeName = await options.ui.text(i18n.t("create.name"), { required: true });
  if (!worktreeName) return;

  const branches = await listBranches(options.repoRoot);
  const sourceBranch = await selectBranch(options.ui, i18n.t("create.sourceBranch"), branches, options.locale);
  if (!sourceBranch) return;

  const newBranchName = await options.ui.text(i18n.t("create.newBranch"));
  if (newBranchName === null) return;

  try {
    const result = await createWorktree({
      repoRoot: options.repoRoot,
      sourceDir: options.repoRoot,
      worktreeName,
      sourceBranch,
      newBranchName: newBranchName.trim() || undefined,
      settings: settingsState.settings
    });
    options.ui.success(`${i18n.t("worktree.created")} ${result.targetPath}`);
    options.ui.note(
      [
        `${i18n.t("summary.copied")}: ${result.copied.length}`,
        `${i18n.t("summary.skippedExisting")}: ${result.skippedExisting.length}`,
        `${i18n.t("summary.postCreate")}: ${result.postCreateCommands.length}`
      ].join("\n"),
      i18n.t("summary.title")
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const localizedPostCreate = message.startsWith("Post-create command failed:")
      ? message.replace("Post-create command failed", i18n.t("errors.postCreateFailed"))
      : message;
    options.ui.error(isBranchAlreadyCheckedOutError(message) ? i18n.t("errors.branchCheckedOut") : localizedPostCreate);
    if (isBranchAlreadyCheckedOutError(message)) {
      const retry = await options.ui.confirm(i18n.t("create.retry"), { initialValue: true });
      if (retry) {
        await runCreateFlow(options);
      }
    }
  }
}

export async function runListFlow(options: {
  repoRoot: string;
  ui: PromptUi;
  locale: LocaleCode;
}): Promise<void> {
  const i18n = createI18n(options.locale);
  const settingsState = await loadRepositorySettings(options.repoRoot);
  const selected = await selectWorktree(options.repoRoot, options.ui, i18n.t("main.list"), options.locale);
  if (!selected) return;

  const action = await options.ui.select<WorktreeAction>(formatWorktreeLabel(selected), [
    { value: "open", label: i18n.t("worktree.open") },
    { value: "remove", label: i18n.t("worktree.remove") },
    { value: "back", label: i18n.t("main.exit") }
  ]);
  if (action === "open") {
    await openWorktree(selected, settingsState.settings.terminalCommand);
  } else if (action === "remove") {
    await confirmAndRemoveWorktree(options.repoRoot, selected, settingsState.settings.deleteBranchWithWorktree, options.ui, options.locale);
  }
}

export async function runDeleteFlow(options: {
  repoRoot: string;
  ui: PromptUi;
  locale: LocaleCode;
}): Promise<void> {
  const settingsState = await loadRepositorySettings(options.repoRoot);
  const selected = await selectWorktree(options.repoRoot, options.ui, createI18n(options.locale).t("main.delete"), options.locale);
  if (!selected) return;
  await confirmAndRemoveWorktree(options.repoRoot, selected, settingsState.settings.deleteBranchWithWorktree, options.ui, options.locale);
}

export async function runSettingsFlow(options: {
  repoRoot: string;
  ui: PromptUi;
  locale: LocaleCode;
}): Promise<void> {
  const i18n = createI18n(options.locale);
  const settingsState = await loadRepositorySettings(options.repoRoot);
  options.ui.note(settingsState.path, i18n.t("settings.activePath"));
  const action = await options.ui.select<SettingsAction>(i18n.t("main.settings"), [
    { value: "create", label: i18n.t("settings.create") },
    { value: "open", label: i18n.t("settings.open") },
    { value: "back", label: i18n.t("main.exit") }
  ]);
  if (action === "create") {
    const settingsPath = await writeDefaultRepositorySettings(options.repoRoot);
    options.ui.success(`Created ${settingsPath}`);
  } else if (action === "open") {
    await writeDefaultRepositorySettings(options.repoRoot);
    await openFile(settingsState.path);
  }
}

export async function maybeCheckForUpdates(enabled: boolean, ui: PromptUi): Promise<void> {
  if (!enabled) return;
  const interval = 24 * 60 * 60 * 1000;
  if (!(await shouldCheckForUpdates(undefined, new Date(), interval))) return;
  await recordUpdateCheck(undefined, new Date());
  const notice = await getUpdateNotice({
    packageName,
    currentVersion: version,
    fetchLatestVersion: () => fetchLatestVersion(packageName)
  });
  if (notice) {
    ui.info(notice);
  }
}

async function selectBranch(ui: PromptUi, message: string, branches: string[], locale: LocaleCode): Promise<string | null> {
  const i18n = createI18n(locale);
  let visibleBranches = branches;
  if (branches.length > 20) {
    const filter = await ui.text(i18n.t("branches.filter"));
    if (filter === null) return null;
    if (filter.trim()) {
      visibleBranches = branches.filter((branch) => branch.toLowerCase().includes(filter.toLowerCase()));
    }
  }
  if (visibleBranches.length === 0) {
    ui.warn(i18n.t("branches.empty"));
    return null;
  }
  return ui.select(message, visibleBranches.map((branch) => ({ value: branch, label: branch })));
}

async function selectWorktree(repoRoot: string, ui: PromptUi, message: string, locale: LocaleCode): Promise<WorktreeInfo | null> {
  const i18n = createI18n(locale);
  const worktrees = await listWorktrees(repoRoot);
  if (worktrees.length === 0) {
    ui.warn(i18n.t("worktrees.empty"));
    return null;
  }
  const selectedPath = await ui.select(
    message,
    worktrees.map((worktree) => ({
      value: worktree.path,
      label: formatWorktreeLabel(worktree)
    }))
  );
  return worktrees.find((worktree) => worktree.path === selectedPath) ?? null;
}

async function confirmAndRemoveWorktree(
  repoRoot: string,
  worktree: WorktreeInfo,
  deleteBranchWithWorktree: boolean,
  ui: PromptUi,
  locale: LocaleCode
): Promise<void> {
  const i18n = createI18n(locale);
  const confirmed = await ui.confirm(`${i18n.t("worktree.remove")}: ${formatWorktreeLabel(worktree)}?`, {
    active: i18n.t("confirm.yes"),
    inactive: i18n.t("confirm.no")
  });
  if (!confirmed) return;

  await removeWorktreeWithOptionalBranch({
    repoRoot,
    worktreePath: worktree.path,
    branchName: worktree.branch,
    deleteBranchWithWorktree
  });
  ui.success(`${i18n.t("worktree.removed")} ${worktree.path}`);
}

async function openWorktree(worktree: WorktreeInfo, terminalCommand: string): Promise<void> {
  if (terminalCommand.trim()) {
    await runTerminalCommand(terminalCommand, worktree);
  } else {
    await openChildShell(worktree.path);
  }
}
