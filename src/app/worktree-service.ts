import { access } from "node:fs/promises";
import { addWorktree, deleteBranch, removeWorktree, type WorktreeInfo } from "../git/git.js";
import { copyMatchingFiles } from "../copy/copier.js";
import { runPostCreateCommands } from "../post-create/commands.js";
import { resolvePathTemplate } from "../config/path-template.js";
import type { TreeflowSettings } from "../config/settings.js";

export interface CreateWorktreeInput {
  repoRoot: string;
  sourceDir: string;
  worktreeName: string;
  sourceBranch: string;
  newBranchName?: string;
  settings: TreeflowSettings;
}

export interface CreateWorktreeResult {
  targetPath: string;
  copied: string[];
  skippedExisting: string[];
  postCreateCommands: string[];
}

export interface WorktreeServiceDeps {
  pathExists: (targetPath: string) => Promise<boolean>;
  addWorktree: typeof addWorktree;
  copyMatchingFiles: typeof copyMatchingFiles;
  runPostCreateCommands: typeof runPostCreateCommands;
}

export async function createWorktree(
  input: CreateWorktreeInput,
  deps: WorktreeServiceDeps = {
    pathExists,
    addWorktree,
    copyMatchingFiles,
    runPostCreateCommands
  }
): Promise<CreateWorktreeResult> {
  const targetPath = resolvePathTemplate(input.settings.pathTemplate, {
    repoRoot: input.repoRoot,
    worktreeName: input.worktreeName,
    branchName: input.newBranchName || input.worktreeName
  });

  if (await deps.pathExists(targetPath)) {
    throw new Error(`Worktree path already exists: ${targetPath}`);
  }

  await deps.addWorktree({
    cwd: input.repoRoot,
    targetPath,
    sourceBranch: input.sourceBranch,
    newBranchName: input.newBranchName?.trim() || undefined
  });
  const copyResult = await deps.copyMatchingFiles({
    sourceDir: input.sourceDir,
    targetDir: targetPath,
    copyPatterns: input.settings.copyPatterns,
    ignorePatterns: input.settings.ignorePatterns
  });
  const postCreate = await deps.runPostCreateCommands(input.settings.postCreateCommands, targetPath);
  if (!postCreate.ok) {
    throw new Error(`Post-create command failed: ${postCreate.failedCommand}`);
  }

  return {
    targetPath,
    copied: copyResult.copied,
    skippedExisting: copyResult.skippedExisting,
    postCreateCommands: postCreate.ran
  };
}

export interface RemoveWorktreeInput {
  repoRoot: string;
  worktreePath: string;
  branchName: string | null;
  deleteBranchWithWorktree: boolean;
}

export async function removeWorktreeWithOptionalBranch(
  input: RemoveWorktreeInput,
  deps: {
    removeWorktree: typeof removeWorktree;
    deleteBranch: typeof deleteBranch;
  } = { removeWorktree, deleteBranch }
): Promise<void> {
  await deps.removeWorktree(input.repoRoot, input.worktreePath);
  if (input.deleteBranchWithWorktree && input.branchName) {
    await deps.deleteBranch(input.repoRoot, input.branchName);
  }
}

export function chooseWorktreeBranch(worktree: WorktreeInfo): string | null {
  return worktree.branch && !worktree.detached ? worktree.branch : null;
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}
