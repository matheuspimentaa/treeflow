import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { copyMatchingFiles, shouldCopyPath } from "./copier.js";

describe("copy patterns", () => {
  test("copy patterns match before ignore patterns veto paths", () => {
    expect(shouldCopyPath(".env.local", ["*.local", ".env*"], [])).toBe(true);
    expect(shouldCopyPath("node_modules/.env.local", ["**/.env.local"], ["**/node_modules/**"])).toBe(false);
  });

  test("copies matching files while preserving relative paths and existing targets", async () => {
    const source = await mkdtemp(path.join(tmpdir(), "treeflow-copy-source-"));
    const target = await mkdtemp(path.join(tmpdir(), "treeflow-copy-target-"));
    try {
      await mkdir(path.join(source, ".vscode"), { recursive: true });
      await mkdir(path.join(source, "node_modules"), { recursive: true });
      await mkdir(path.join(target, ".vscode"), { recursive: true });
      await writeFile(path.join(source, ".env.local"), "SECRET=1");
      await writeFile(path.join(source, ".vscode", "settings.json"), "{\"source\":true}");
      await writeFile(path.join(target, ".vscode", "settings.json"), "{\"target\":true}");
      await writeFile(path.join(source, "node_modules", ".env.local"), "ignored");

      const result = await copyMatchingFiles({
        sourceDir: source,
        targetDir: target,
        copyPatterns: [".env*", ".vscode/settings.json", "**/.env.local"],
        ignorePatterns: ["**/node_modules/**"]
      });

      await expect(readFile(path.join(target, ".env.local"), "utf8")).resolves.toBe("SECRET=1");
      await expect(readFile(path.join(target, ".vscode", "settings.json"), "utf8")).resolves.toBe("{\"target\":true}");
      expect(result.copied).toEqual([".env.local"]);
      expect(result.skippedExisting).toEqual([".vscode/settings.json"]);
    } finally {
      await rm(source, { recursive: true, force: true });
      await rm(target, { recursive: true, force: true });
    }
  });
});
