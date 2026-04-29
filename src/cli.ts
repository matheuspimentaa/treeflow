#!/usr/bin/env node
import { parseArgs, helpText } from "./cli/args.js";
import { getShellInitSnippet } from "./shell/shell-integration.js";
import { findRepositoryRoot, writeDefaultRepositorySettings } from "./config/settings.js";
import { listWorktrees } from "./git/git.js";
import { selectWorktreePath } from "./shell/select-path.js";
import { runTui, ensureLanguage } from "./tui/app.js";
import { ClackUi } from "./ui/clack-ui.js";
import { version } from "./version.js";

export async function main(argv = process.argv.slice(2)): Promise<number> {
  try {
    const args = parseArgs(argv);

    if (args.command === "help") {
      process.stdout.write(`${helpText()}\n`);
      return 0;
    }
    if (args.command === "version") {
      process.stdout.write(`${version}\n`);
      return 0;
    }
    if (args.command === "shell-init") {
      process.stdout.write(`${getShellInitSnippet(args.shell)}\n`);
      return 0;
    }
    if (args.command === "init") {
      const repoRoot = await findRepositoryRoot(process.cwd());
      const settingsPath = await writeDefaultRepositorySettings(repoRoot);
      process.stdout.write(`Created ${settingsPath}\n`);
      return 0;
    }
    if (args.command === "language") {
      await ensureLanguage(new ClackUi(), true);
      return 0;
    }
    if (args.command === "select-path") {
      const repoRoot = await findRepositoryRoot(process.cwd());
      const selected = await selectWorktreePath({
        worktrees: await listWorktrees(repoRoot),
        input: process.stdin,
        uiOutput: args.stdio === "stderr" ? process.stderr : process.stdout,
        stdout: process.stdout
      });
      return selected ? 0 : 1;
    }

    await runTui();
    return 0;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

if (import.meta.url === `file://${process.argv[1]?.replaceAll("\\", "/")}` || process.argv[1]?.endsWith("cli.js")) {
  const code = await main();
  process.exitCode = code;
}
