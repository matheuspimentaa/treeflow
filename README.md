# Treeflow

Treeflow is a lightweight terminal UI for managing Git worktrees across PowerShell 7+, zsh, and Git Bash.

## Install

```sh
npm install -g treeflow
```

You can also run it with an npm package runner:

```sh
npx treeflow
```

Treeflow does not ask interactive questions during npm installation. On the first interactive run, it asks for your language and stores that preference in user-level config.

## Usage

```sh
treeflow
```

The main TUI can:

- create a worktree from a selected source branch
- list worktrees as `[worktree-name] (branch-name)`
- open a worktree in a child shell or configured terminal command
- remove worktrees after confirmation
- create or open `.treeflow/settings.json`

## Shell Integration

A CLI process cannot change the directory of its parent shell by itself. Treeflow provides shell snippets that define `tfcd`, which asks Treeflow for the selected worktree path and then changes directory in the current shell.

PowerShell 7+:

```powershell
treeflow shell-init powershell | Invoke-Expression
```

Add the output to your PowerShell profile to keep it available.

zsh:

```sh
eval "$(treeflow shell-init zsh)"
```

Git Bash:

```sh
eval "$(treeflow shell-init bash)"
```

After installation:

```sh
tfcd
```

## Repository Settings

Create default settings:

```sh
treeflow init
```

Example `.treeflow/settings.json`:

```json
{
  "copyPatterns": [
    ".env",
    ".env.*",
    ".vscode/settings.json",
    ".vscode/launch.json",
    ".vscode/tasks.json",
    ".vscode/extensions.json",
    ".npmrc",
    ".yarnrc.yml"
  ],
  "ignorePatterns": [
    "**/node_modules/**",
    "**/dist/**",
    "**/build/**",
    "**/.next/**",
    "**/.nuxt/**",
    "**/.turbo/**",
    "**/coverage/**",
    "**/.cache/**",
    "**/.git/**",
    "**/Thumbs.db",
    "**/.DS_Store"
  ],
  "pathTemplate": "$BASE_PATH.worktree/$BRANCH_NAME",
  "postCreateCommands": [],
  "terminalCommand": "",
  "deleteBranchWithWorktree": false,
  "checkForUpdates": true
}
```

Available template variables:

- `$BASE_PATH`: repository name
- `$WORKTREE_PATH`: selected worktree path in terminal commands
- `$BRANCH_NAME`: new branch name or worktree name, sanitized for paths

## Commands

```sh
treeflow --help
treeflow --version
treeflow init
treeflow language
treeflow shell-init powershell
treeflow shell-init zsh
treeflow shell-init bash
```

## Development

```sh
npm install
npm test
npm run typecheck
npm run build
npm run smoke:package
```
