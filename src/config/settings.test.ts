import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  defaultSettings,
  findRepositoryRoot,
  loadRepositorySettings,
  validateSettings,
  writeDefaultRepositorySettings
} from "./settings.js";

async function tempRepo() {
  const dir = await mkdtemp(path.join(tmpdir(), "treeflow-settings-"));
  await writeFile(path.join(dir, ".git"), "gitdir: .git/worktrees/example\n");
  return dir;
}

describe("repository settings", () => {
  test("default settings include safe copy and ignore patterns", () => {
    expect(defaultSettings.copyPatterns).toEqual(
      expect.arrayContaining([".env", ".env.*", ".vscode/settings.json", ".npmrc"])
    );
    expect(defaultSettings.ignorePatterns).toEqual(
      expect.arrayContaining(["**/node_modules/**", "**/dist/**", "**/.git/**", "**/.DS_Store"])
    );
    expect(defaultSettings.pathTemplate).toBe("$BASE_PATH.worktree/$BRANCH_NAME");
    expect(defaultSettings.deleteBranchWithWorktree).toBe(false);
    expect(defaultSettings.checkForUpdates).toBe(true);
  });

  test("validates settings types with useful key names", () => {
    const result = validateSettings({ copyPatterns: ".env" });

    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("copyPatterns");
  });

  test("loads repository settings from .treeflow/settings.json", async () => {
    const repo = await tempRepo();
    try {
      await writeFile(
        path.join(repo, ".treeflow", "settings.json"),
        JSON.stringify({ ...defaultSettings, terminalCommand: "code $WORKTREE_PATH" }),
        { flag: "wx" }
      ).catch(async (error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
        const fs = await import("node:fs/promises");
        await fs.mkdir(path.join(repo, ".treeflow"), { recursive: true });
        await writeFile(
          path.join(repo, ".treeflow", "settings.json"),
          JSON.stringify({ ...defaultSettings, terminalCommand: "code $WORKTREE_PATH" })
        );
      });

      const loaded = await loadRepositorySettings(repo);

      expect(loaded.settings.terminalCommand).toBe("code $WORKTREE_PATH");
      expect(loaded.path).toBe(path.join(repo, ".treeflow", "settings.json"));
      expect(loaded.created).toBe(false);
    } finally {
      await rm(repo, { recursive: true, force: true });
    }
  });

  test("writes default repository settings when requested", async () => {
    const repo = await tempRepo();
    try {
      const settingsPath = await writeDefaultRepositorySettings(repo);
      const raw = await readFile(settingsPath, "utf8");

      expect(JSON.parse(raw)).toMatchObject(defaultSettings);
    } finally {
      await rm(repo, { recursive: true, force: true });
    }
  });

  test("finds repository root by walking upward", async () => {
    const repo = await tempRepo();
    try {
      const nested = path.join(repo, "packages", "app");
      const fs = await import("node:fs/promises");
      await fs.mkdir(nested, { recursive: true });

      await expect(findRepositoryRoot(nested)).resolves.toBe(repo);
    } finally {
      await rm(repo, { recursive: true, force: true });
    }
  });
});
