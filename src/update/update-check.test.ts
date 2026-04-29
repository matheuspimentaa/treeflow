import { describe, expect, test } from "vitest";
import { getUpdateNotice } from "./update-check.js";

describe("update checks", () => {
  test("returns a notice when the registry has a newer version", async () => {
    const notice = await getUpdateNotice({
      packageName: "treeflow",
      currentVersion: "0.1.0",
      fetchLatestVersion: async () => "0.2.0"
    });

    expect(notice).toContain("0.2.0");
  });

  test("does not return a notice when current version is latest", async () => {
    const notice = await getUpdateNotice({
      packageName: "treeflow",
      currentVersion: "0.2.0",
      fetchLatestVersion: async () => "0.2.0"
    });

    expect(notice).toBeNull();
  });
});
