import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface TreeflowSettings {
  copyPatterns: string[];
  ignorePatterns: string[];
  pathTemplate: string;
  postCreateCommands: string[];
  terminalCommand: string;
  deleteBranchWithWorktree: boolean;
  checkForUpdates: boolean;
}

export const defaultSettings: TreeflowSettings = {
  copyPatterns: [
    ".env",
    ".env.*",
    ".vscode/settings.json",
    ".vscode/launch.json",
    ".vscode/tasks.json",
    ".vscode/extensions.json",
    ".npmrc",
    ".yarnrc.yml"
  ],
  ignorePatterns: [
    "**/node_modules/**",
    "**/dist/**",
    "**/build/**",
    "**/.next/**",
    "**/.nuxt/**",
    "**/.turbo/**",
    "**/coverage/**",
    "**/.cache/**",
    "**/.git/**",
    "**/Thumbs.db",
    "**/.DS_Store"
  ],
  pathTemplate: "$BASE_PATH.worktree/$BRANCH_NAME",
  postCreateCommands: [],
  terminalCommand: "",
  deleteBranchWithWorktree: false,
  checkForUpdates: true
};

const arrayKeys = ["copyPatterns", "ignorePatterns", "postCreateCommands"] as const;
const stringKeys = ["pathTemplate", "terminalCommand"] as const;
const booleanKeys = ["deleteBranchWithWorktree", "checkForUpdates"] as const;

export function validateSettings(value: unknown): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, errors: ["settings must be an object"] };
  }

  const candidate = value as Record<string, unknown>;
  for (const key of arrayKeys) {
    if (key in candidate && !isStringArray(candidate[key])) {
      errors.push(`${key} must be an array of strings`);
    }
  }
  for (const key of stringKeys) {
    if (key in candidate && typeof candidate[key] !== "string") {
      errors.push(`${key} must be a string`);
    }
  }
  for (const key of booleanKeys) {
    if (key in candidate && typeof candidate[key] !== "boolean") {
      errors.push(`${key} must be a boolean`);
    }
  }

  return { ok: errors.length === 0, errors };
}

export async function loadRepositorySettings(startDir: string): Promise<{
  settings: TreeflowSettings;
  path: string;
  created: boolean;
}> {
  const repoRoot = await findRepositoryRoot(startDir);
  const settingsPath = getSettingsPath(repoRoot);

  try {
    const raw = await readFile(settingsPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<TreeflowSettings>;
    const validation = validateSettings(parsed);
    if (!validation.ok) {
      throw new Error(`Invalid settings: ${validation.errors.join("; ")}`);
    }

    return {
      settings: { ...defaultSettings, ...parsed },
      path: settingsPath,
      created: false
    };
  } catch (error) {
    if (isErrno(error, "ENOENT")) {
      return { settings: defaultSettings, path: settingsPath, created: false };
    }
    throw error;
  }
}

export async function writeDefaultRepositorySettings(repoRoot: string): Promise<string> {
  const settingsPath = getSettingsPath(repoRoot);
  await mkdir(path.dirname(settingsPath), { recursive: true });
  await writeFile(settingsPath, `${JSON.stringify(defaultSettings, null, 2)}\n`, "utf8");
  return settingsPath;
}

export async function findRepositoryRoot(startDir: string): Promise<string> {
  let current = path.resolve(startDir);

  while (true) {
    if (await exists(path.join(current, ".git"))) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error("Not inside a Git repository");
    }
    current = parent;
  }
}

export function getSettingsPath(repoRoot: string): string {
  return path.join(repoRoot, ".treeflow", "settings.json");
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

function isErrno(error: unknown, code: string): error is NodeJS.ErrnoException {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === code;
}
