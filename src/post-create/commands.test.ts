import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { runPostCreateCommands } from "./commands.js";

describe("post-create commands", () => {
  test("runs commands sequentially from the worktree directory", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "treeflow-post-"));
    try {
      const result = await runPostCreateCommands(["node -e \"process.exit(process.cwd().includes('treeflow-post-') ? 0 : 1)\""], cwd);

      expect(result.ok).toBe(true);
      expect(result.ran).toHaveLength(1);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });

  test("stops at the first failing command", async () => {
    const cwd = await mkdtemp(path.join(tmpdir(), "treeflow-post-"));
    try {
      const result = await runPostCreateCommands(["node -e \"process.exit(7)\"", "node -e \"process.exit(0)\""], cwd);

      expect(result.ok).toBe(false);
      expect(result.failedCommand).toBe("node -e \"process.exit(7)\"");
      expect(result.ran).toHaveLength(1);
    } finally {
      await rm(cwd, { recursive: true, force: true });
    }
  });
});
