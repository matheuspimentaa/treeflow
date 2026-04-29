import type { SupportedShell } from "../shell/shell-integration.js";

export type CliArgs =
  | { command: "tui" }
  | { command: "help" }
  | { command: "version" }
  | { command: "init" }
  | { command: "language" }
  | { command: "shell-init"; shell: SupportedShell }
  | { command: "select-path"; stdio: "stdout" | "stderr" };

export function parseArgs(argv: string[]): CliArgs {
  const [command, second, third] = argv;

  if (!command) return { command: "tui" };
  if (command === "--help" || command === "-h" || command === "help") return { command: "help" };
  if (command === "--version" || command === "-v" || command === "version") return { command: "version" };
  if (command === "init") return { command: "init" };
  if (command === "language") return { command: "language" };
  if (command === "shell-init") {
    if (second === "powershell" || second === "zsh" || second === "bash") {
      return { command: "shell-init", shell: second };
    }
    throw new Error("Usage: treeflow shell-init <powershell|zsh|bash>");
  }
  if (command === "select-path") {
    const stdio = second === "--stdio" && third === "stderr" ? "stderr" : "stdout";
    return { command: "select-path", stdio };
  }

  throw new Error(`Unknown command: ${command}`);
}

export function helpText(): string {
  return [
    "Treeflow",
    "",
    "Usage:",
    "  treeflow",
    "  treeflow init",
    "  treeflow language",
    "  treeflow shell-init <powershell|zsh|bash>",
    "  treeflow select-path --stdio stderr",
    "",
    "Shell integration:",
    "  Add the output of shell-init to your shell profile, then run tfcd."
  ].join("\n");
}
