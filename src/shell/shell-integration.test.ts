import { describe, expect, test } from "vitest";
import { getShellInitSnippet } from "./shell-integration.js";

describe("shell integration snippets", () => {
  test("generates PowerShell integration with literal path navigation", () => {
    const snippet = getShellInitSnippet("powershell");

    expect(snippet).toContain("function tfcd");
    expect(snippet).toContain("treeflow select-path --stdio stderr");
    expect(snippet).toContain("Set-Location -LiteralPath");
  });

  test("generates zsh integration without word splitting selected paths", () => {
    const snippet = getShellInitSnippet("zsh");

    expect(snippet).toContain("tfcd()");
    expect(snippet).toContain("cd -- \"$path\"");
  });

  test("generates Git Bash integration without word splitting selected paths", () => {
    const snippet = getShellInitSnippet("bash");

    expect(snippet).toContain("tfcd()");
    expect(snippet).toContain("cd -- \"$path\"");
  });
});
