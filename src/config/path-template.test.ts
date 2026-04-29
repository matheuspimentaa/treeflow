import path from "node:path";
import { describe, expect, test } from "vitest";
import { resolvePathTemplate, safePathSegment } from "./path-template.js";

describe("path template", () => {
  test("sanitizes branch names for filesystem paths", () => {
    expect(safePathSegment("feature/new flow")).toBe("feature-new-flow");
  });

  test("resolves default worktree path beside the repository", () => {
    const repoRoot = path.join("tmp", "app");

    const resolved = resolvePathTemplate("$BASE_PATH.worktree/$BRANCH_NAME", {
      repoRoot,
      worktreeName: "feature-a",
      branchName: "feature/a"
    });

    expect(resolved).toBe(path.resolve("tmp", "app.worktree", "feature-a"));
  });

  test("uses worktree name when branch name is blank", () => {
    const resolved = resolvePathTemplate("$BASE_PATH.worktree/$BRANCH_NAME", {
      repoRoot: path.join("tmp", "app"),
      worktreeName: "local-copy",
      branchName: ""
    });

    expect(resolved).toBe(path.resolve("tmp", "app.worktree", "local-copy"));
  });
});
