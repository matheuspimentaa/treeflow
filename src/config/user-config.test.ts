import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { loadUserConfig, recordUpdateCheck, saveUserConfig, shouldCheckForUpdates } from "./user-config.js";

describe("user config", () => {
  test("persists language preferences separately from repository settings", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "treeflow-user-"));
    try {
      await saveUserConfig({ language: "pt-BR" }, dir);

      await expect(loadUserConfig(dir)).resolves.toMatchObject({ language: "pt-BR" });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  test("rate-limits update checks by timestamp", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "treeflow-user-"));
    try {
      const now = new Date("2026-04-29T12:00:00.000Z");
      await recordUpdateCheck(dir, now);

      expect(await shouldCheckForUpdates(dir, now, 24 * 60 * 60 * 1000)).toBe(false);
      expect(
        await shouldCheckForUpdates(dir, new Date("2026-05-01T12:00:00.000Z"), 24 * 60 * 60 * 1000)
      ).toBe(true);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
