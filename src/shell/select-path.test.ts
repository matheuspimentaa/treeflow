import { Readable, Writable } from "node:stream";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { selectWorktreePath } from "./select-path.js";

describe("select path mode", () => {
  test("writes prompts to the UI stream and only selected path to stdout", async () => {
    let uiOutput = "";
    let stdout = "";

    const selected = await selectWorktreePath({
      worktrees: [
        { path: path.resolve("repo"), head: "1", branch: "main", detached: false },
        { path: path.resolve("repo.worktree", "feature-a"), head: "2", branch: "feature/a", detached: false }
      ],
      input: Readable.from(["2\n"]),
      uiOutput: writable((chunk) => {
        uiOutput += chunk;
      }),
      stdout: writable((chunk) => {
        stdout += chunk;
      })
    });

    expect(selected).toBe(path.resolve("repo.worktree", "feature-a"));
    expect(stdout.trim()).toBe(path.resolve("repo.worktree", "feature-a"));
    expect(uiOutput).toContain("[feature-a] (feature/a)");
  });
});

function writable(write: (chunk: string) => void): Writable {
  return new Writable({
    write(chunk, _encoding, callback) {
      write(String(chunk));
      callback();
    }
  });
}
