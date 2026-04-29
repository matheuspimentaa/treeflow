import { spawn } from "node:child_process";
import path from "node:path";
import type { WorktreeInfo } from "../git/git.js";

export async function runTerminalCommand(commandTemplate: string, worktree: WorktreeInfo): Promise<number | null> {
  const command = interpolateTerminalCommand(commandTemplate, worktree);
  return runShellCommand(command, worktree.path);
}

export async function openChildShell(worktreePath: string): Promise<number | null> {
  const shell = process.env.SHELL || process.env.ComSpec || process.env.COMSPEC || (process.platform === "win32" ? "pwsh" : "sh");
  return new Promise((resolve) => {
    const child = spawn(shell, {
      cwd: worktreePath,
      stdio: "inherit",
      windowsHide: false
    });
    child.on("close", (code) => resolve(code));
    child.on("error", () => resolve(1));
  });
}

export async function openFile(filePath: string): Promise<number | null> {
  const editor = process.env.EDITOR;
  if (editor) {
    return runShellCommand(`${editor} "${filePath}"`, path.dirname(filePath));
  }
  if (process.platform === "win32") {
    return runShellCommand(`notepad "${filePath}"`, path.dirname(filePath));
  }
  if (process.platform === "darwin") {
    return runShellCommand(`open "${filePath}"`, path.dirname(filePath));
  }
  return runShellCommand(`xdg-open "${filePath}"`, path.dirname(filePath));
}

export function interpolateTerminalCommand(commandTemplate: string, worktree: WorktreeInfo): string {
  return commandTemplate
    .replaceAll("$WORKTREE_PATH", quote(worktree.path))
    .replaceAll("$BRANCH_NAME", worktree.branch ?? "")
    .replaceAll("$BASE_PATH", path.basename(worktree.path));
}

function runShellCommand(command: string, cwd: string): Promise<number | null> {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      stdio: "inherit",
      windowsHide: true
    });
    child.on("close", (code) => resolve(code));
    child.on("error", () => resolve(1));
  });
}

function quote(value: string): string {
  if (value.includes(" ")) {
    return `"${value.replaceAll('"', '\\"')}"`;
  }
  return value;
}
