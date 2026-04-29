import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { describe, expect, test } from "vitest";
import { defaultSettings } from "../config/settings.js";
import { listWorktrees } from "../git/git.js";
import { createWorktree, removeWorktreeWithOptionalBranch } from "./worktree-service.js";

const execFileAsync = promisify(execFile);

describe("worktree service integration", () => {
  test("creates, lists, copies into, runs post-create for, and removes a Git worktree", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "treeflow-git-"));
    const repo = path.join(root, "repo");
    await mkdir(repo);

    try {
      await git(root, ["init", "-b", "main", repo]);
      await git(repo, ["config", "user.email", "treeflow@example.com"]);
      await git(repo, ["config", "user.name", "Treeflow"]);
      await writeFile(path.join(repo, "README.md"), "# repo\n");
      await writeFile(path.join(repo, ".env.local"), "SECRET=1\n");
      await git(repo, ["add", "README.md"]);
      await git(repo, ["commit", "-m", "initial"]);

      const result = await createWorktree({
        repoRoot: repo,
        sourceDir: repo,
        worktreeName: "feature-a",
        sourceBranch: "main",
        newBranchName: "feature/a",
        settings: {
          ...defaultSettings,
          copyPatterns: [".env*"],
          postCreateCommands: ["node -e \"require('fs').writeFileSync('post.txt','ok')\""]
        }
      });

      await expect(readFile(path.join(result.targetPath, ".env.local"), "utf8")).resolves.toBe("SECRET=1\n");
      await expect(readFile(path.join(result.targetPath, "post.txt"), "utf8")).resolves.toBe("ok");
      expect((await listWorktrees(repo)).some((worktree) => worktree.branch === "feature/a")).toBe(true);

      await removeWorktreeWithOptionalBranch({
        repoRoot: repo,
        worktreePath: result.targetPath,
        branchName: "feature/a",
        deleteBranchWithWorktree: false
      });

      expect((await listWorktrees(repo)).some((worktree) => worktree.path === result.targetPath)).toBe(false);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});

async function git(cwd: string, args: string[]): Promise<void> {
  await execFileAsync("git", args, { cwd, windowsHide: true });
}
