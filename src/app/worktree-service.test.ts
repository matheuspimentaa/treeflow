import path from "node:path";
import { describe, expect, test } from "vitest";
import { defaultSettings } from "../config/settings.js";
import { createWorktree, removeWorktreeWithOptionalBranch } from "./worktree-service.js";

describe("worktree service", () => {
  test("creates a new branch worktree, copies files, and runs post-create commands", async () => {
    const calls: string[] = [];
    const targetPath = path.resolve("repo.worktree", "feature-a");

    const result = await createWorktree(
      {
        repoRoot: path.resolve("repo"),
        sourceDir: path.resolve("repo"),
        worktreeName: "feature-a",
        sourceBranch: "main",
        newBranchName: "feature/a",
        settings: { ...defaultSettings, postCreateCommands: ["npm install"] }
      },
      {
        pathExists: async () => false,
        addWorktree: async (options) => {
          calls.push(`add:${options.newBranchName}:${options.sourceBranch}:${options.targetPath}`);
        },
        copyMatchingFiles: async () => {
          calls.push("copy");
          return { copied: [".env.local"], skippedExisting: [] };
        },
        runPostCreateCommands: async () => {
          calls.push("post");
          return { ok: true, ran: ["npm install"] };
        }
      }
    );

    expect(result.targetPath).toBe(targetPath);
    expect(calls).toEqual([`add:feature/a:main:${targetPath}`, "copy", "post"]);
  });

  test("fails before Git when the target path already exists", async () => {
    await expect(
      createWorktree(
        {
          repoRoot: path.resolve("repo"),
          sourceDir: path.resolve("repo"),
          worktreeName: "feature-a",
          sourceBranch: "main",
          newBranchName: "feature/a",
          settings: defaultSettings
        },
        {
          pathExists: async () => true,
          addWorktree: async () => {
            throw new Error("should not run");
          },
          copyMatchingFiles: async () => ({ copied: [], skippedExisting: [] }),
          runPostCreateCommands: async () => ({ ok: true, ran: [] })
        }
      )
    ).rejects.toThrow("already exists");
  });

  test("removes a worktree and only deletes branch when configured", async () => {
    const calls: string[] = [];
    await removeWorktreeWithOptionalBranch(
      {
        repoRoot: path.resolve("repo"),
        worktreePath: path.resolve("repo.worktree", "feature-a"),
        branchName: "feature/a",
        deleteBranchWithWorktree: true
      },
      {
        removeWorktree: async (_repoRoot, worktreePath) => {
          calls.push(`remove:${worktreePath}`);
        },
        deleteBranch: async (_repoRoot, branchName) => {
          calls.push(`branch:${branchName}`);
        }
      }
    );

    expect(calls).toEqual([`remove:${path.resolve("repo.worktree", "feature-a")}`, "branch:feature/a"]);
  });
});
