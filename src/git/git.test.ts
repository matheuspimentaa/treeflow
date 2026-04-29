import path from "node:path";
import { describe, expect, test } from "vitest";
import {
  formatWorktreeLabel,
  isBranchAlreadyCheckedOutError,
  parseBranchList,
  parseWorktreeList
} from "./git.js";

describe("git parsing", () => {
  test("parses porcelain worktree output", () => {
    const output = [
      `worktree ${path.resolve("repo")}`,
      "HEAD abc123",
      "branch refs/heads/main",
      "",
      `worktree ${path.resolve("repo.worktree", "feature-a")}`,
      "HEAD def456",
      "branch refs/heads/feature/a",
      "",
      `worktree ${path.resolve("repo.worktree", "detached")}`,
      "HEAD 999999",
      "detached",
      ""
    ].join("\n");

    const worktrees = parseWorktreeList(output);

    expect(worktrees).toEqual([
      expect.objectContaining({ branch: "main", head: "abc123" }),
      expect.objectContaining({ branch: "feature/a", head: "def456" }),
      expect.objectContaining({ branch: null, detached: true, head: "999999" })
    ]);
  });

  test("formats labels as [worktree-name] (branch-name)", () => {
    expect(
      formatWorktreeLabel({
        path: path.join("repo.worktree", "feature-a"),
        head: "abc",
        branch: "feature/a",
        detached: false
      })
    ).toBe("[feature-a] (feature/a)");
  });

  test("uses detached status when a worktree has no branch", () => {
    expect(
      formatWorktreeLabel({
        path: path.join("repo.worktree", "detached"),
        head: "abcdef1234567890",
        branch: null,
        detached: true
      })
    ).toBe("[detached] (detached abcdef1)");
  });

  test("parses local and remote branch lists", () => {
    const branches = parseBranchList("main\nfeature/a\norigin/main\norigin/feature/b\n");

    expect(branches).toEqual(["main", "feature/a", "origin/main", "origin/feature/b"]);
  });

  test("detects branch already checked out errors", () => {
    expect(isBranchAlreadyCheckedOutError("fatal: 'main' is already checked out at '/tmp/repo'")).toBe(true);
  });
});
