import readline from "node:readline/promises";
import type { Readable, Writable } from "node:stream";
import { formatWorktreeLabel, type WorktreeInfo } from "../git/git.js";

export async function selectWorktreePath(options: {
  worktrees: WorktreeInfo[];
  input: Readable;
  uiOutput: Writable;
  stdout: Writable;
}): Promise<string | null> {
  if (options.worktrees.length === 0) {
    options.uiOutput.write("No Git worktrees found.\n");
    return null;
  }

  options.uiOutput.write("Select a worktree:\n");
  options.worktrees.forEach((worktree, index) => {
    options.uiOutput.write(`  ${index + 1}. ${formatWorktreeLabel(worktree)}\n`);
  });

  const rl = readline.createInterface({
    input: options.input,
    output: options.uiOutput,
    terminal: false
  });

  try {
    const answer = await rl.question("> ");
    const index = Number.parseInt(answer.trim(), 10) - 1;
    const selected = options.worktrees[index];
    if (!selected) {
      options.uiOutput.write("Invalid selection.\n");
      return null;
    }
    options.stdout.write(`${selected.path}\n`);
    return selected.path;
  } finally {
    rl.close();
  }
}
