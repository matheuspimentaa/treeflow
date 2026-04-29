import { describe, expect, test } from "vitest";
import { parseArgs } from "./args.js";

describe("cli args", () => {
  test("parses shell initialization commands", () => {
    expect(parseArgs(["shell-init", "powershell"])).toEqual({ command: "shell-init", shell: "powershell" });
  });

  test("parses shell path selection mode using stderr for TUI output", () => {
    expect(parseArgs(["select-path", "--stdio", "stderr"])).toEqual({
      command: "select-path",
      stdio: "stderr"
    });
  });

  test("falls back to interactive TUI when no command is provided", () => {
    expect(parseArgs([])).toEqual({ command: "tui" });
  });
});
