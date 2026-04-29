export type SupportedShell = "powershell" | "zsh" | "bash";

export function getShellInitSnippet(shell: SupportedShell): string {
  switch (shell) {
    case "powershell":
      return [
        "function tfcd {",
        "  $path = treeflow select-path --stdio stderr",
        "  if ($LASTEXITCODE -eq 0 -and $path) {",
        "    Set-Location -LiteralPath $path",
        "  }",
        "}"
      ].join("\n");
    case "zsh":
      return posixSnippet();
    case "bash":
      return posixSnippet();
  }
}

function posixSnippet(): string {
  return [
    "tfcd() {",
    "  local path",
    "  path=\"$(treeflow select-path --stdio stderr)\"",
    "  local status=$?",
    "  if [ $status -eq 0 ] && [ -n \"$path\" ]; then",
    "    cd -- \"$path\"",
    "  fi",
    "  return $status",
    "}"
  ].join("\n");
}
