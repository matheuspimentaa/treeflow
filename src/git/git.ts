import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export interface WorktreeInfo {
  path: string;
  head: string | null;
  branch: string | null;
  detached: boolean;
}

export interface GitRunResult {
  stdout: string;
  stderr: string;
}

export async function runGit(args: string[], cwd: string): Promise<GitRunResult> {
  try {
    const { stdout, stderr } = await execFileAsync("git", args, {
      cwd,
      encoding: "utf8",
      windowsHide: true,
      maxBuffer: 10 * 1024 * 1024
    });
    return { stdout, stderr };
  } catch (error) {
    const gitError = error as Error & { stdout?: string; stderr?: string; code?: number };
    const message = gitError.stderr || gitError.stdout || gitError.message;
    throw new GitCommandError(message, gitError.code ?? 1, gitError.stdout ?? "", gitError.stderr ?? "");
  }
}

export class GitCommandError extends Error {
  constructor(
    message: string,
    public readonly exitCode: number,
    public readonly stdout: string,
    public readonly stderr: string
  ) {
    super(message.trim() || "Git command failed");
  }
}

export function parseWorktreeList(output: string): WorktreeInfo[] {
  return output
    .split(/\r?\n\r?\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const worktree: WorktreeInfo = {
        path: "",
        head: null,
        branch: null,
        detached: false
      };

      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith("worktree ")) {
          worktree.path = line.slice("worktree ".length);
        } else if (line.startsWith("HEAD ")) {
          worktree.head = line.slice("HEAD ".length);
        } else if (line.startsWith("branch ")) {
          worktree.branch = cleanRefName(line.slice("branch ".length));
        } else if (line === "detached") {
          worktree.detached = true;
        }
      }
      return worktree;
    });
}

export function parseBranchList(output: string): string[] {
  return Array.from(
    new Set(
      output
        .split(/\r?\n/)
        .map((line) => line.trim().replace(/^\* /, ""))
        .filter(Boolean)
        .filter((line) => !line.includes(" -> "))
        .map(cleanRefName)
    )
  );
}

export function formatWorktreeLabel(worktree: WorktreeInfo): string {
  const name = path.basename(worktree.path);
  const branch =
    worktree.branch ??
    (worktree.detached ? `detached ${(worktree.head ?? "").slice(0, 7)}` : worktree.head ?? "unknown");
  return `[${name}] (${branch})`;
}

export function isBranchAlreadyCheckedOutError(message: string): boolean {
  return /already checked out/i.test(message);
}

export async function listWorktrees(cwd: string): Promise<WorktreeInfo[]> {
  const { stdout } = await runGit(["worktree", "list", "--porcelain"], cwd);
  return parseWorktreeList(stdout);
}

export async function listBranches(cwd: string): Promise<string[]> {
  const { stdout } = await runGit(["for-each-ref", "--format=%(refname:short)", "refs/heads", "refs/remotes"], cwd);
  return parseBranchList(stdout);
}

export async function addWorktree(options: {
  cwd: string;
  targetPath: string;
  sourceBranch: string;
  newBranchName?: string;
}): Promise<void> {
  const args = options.newBranchName
    ? ["worktree", "add", "-b", options.newBranchName, options.targetPath, options.sourceBranch]
    : ["worktree", "add", options.targetPath, options.sourceBranch];
  await runGit(args, options.cwd);
}

export async function removeWorktree(cwd: string, worktreePath: string): Promise<void> {
  await runGit(["worktree", "remove", "--force", worktreePath], cwd);
}

export async function deleteBranch(cwd: string, branchName: string): Promise<void> {
  await runGit(["branch", "-d", branchName], cwd);
}

function cleanRefName(ref: string): string {
  return ref.replace(/^refs\/heads\//, "").replace(/^refs\/remotes\//, "").trim();
}
