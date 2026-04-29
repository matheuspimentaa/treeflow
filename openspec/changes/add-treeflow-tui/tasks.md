## 1. Project Foundation

- [x] 1.1 Create the Node.js/TypeScript package structure with `package.json`, `tsconfig.json`, source folders, build output, and npm metadata.
- [x] 1.2 Add a `treeflow` executable entry point that starts the CLI and handles top-level errors.
- [x] 1.3 Add the terminal prompt/TUI dependency and a small UI abstraction for prompts, selects, confirms, spinners, and cancellation.
- [x] 1.4 Add a test runner and baseline scripts for build, unit tests, lint or typecheck, and package smoke checks.

## 2. Configuration and Localization

- [x] 2.1 Implement repository root discovery and `.treeflow/settings.json` loading.
- [x] 2.2 Define the settings schema, validation, and built-in default settings.
- [x] 2.3 Implement settings creation or init flow for missing `.treeflow/settings.json`.
- [x] 2.4 Implement user-level config storage for personal preferences and update-check timestamps.
- [x] 2.5 Add locale resource files for `pt-BR` and `en` with stable message keys.
- [x] 2.6 Implement locale selection, English fallback behavior, and first-run language persistence.

## 3. Git and Worktree Core

- [x] 3.1 Implement a Git adapter for command execution, repository validation, and localized error mapping.
- [x] 3.2 Implement parsing for `git worktree list --porcelain` and branch listing.
- [x] 3.3 Implement worktree display models using `[worktree-name] (branch-name)` formatting.
- [x] 3.4 Implement path template resolution with filesystem-safe branch and worktree path segments.
- [x] 3.5 Implement worktree creation for new-branch and blank-branch flows.
- [x] 3.6 Implement recovery behavior when Git rejects creation because a branch is already checked out elsewhere.
- [x] 3.7 Implement worktree removal and optional safe branch deletion.

## 4. Copying and Post-Create Behavior

- [x] 4.1 Implement glob-based copy pattern matching from source worktree to target worktree.
- [x] 4.2 Implement ignore pattern precedence and default ignore coverage for dependencies, build output, Git internals, caches, and OS metadata.
- [x] 4.3 Implement safe file copying that preserves relative paths and avoids overwriting existing target files by default.
- [x] 4.4 Implement sequential `postCreateCommands` execution in the new worktree directory.
- [x] 4.5 Add localized summaries for copied files and post-create command failures.

## 5. TUI Workflows

- [x] 5.1 Implement the localized main menu with create, list, delete, settings, and exit actions.
- [x] 5.2 Implement the create worktree TUI flow for worktree name, source branch selection, optional branch name, confirmation, and result summary.
- [x] 5.3 Implement the list worktrees TUI flow and selected-worktree action menu.
- [x] 5.4 Implement the delete worktree TUI flow with explicit Yes/No confirmation.
- [x] 5.5 Implement a settings view that shows the active settings path and offers to create or open the settings file.
- [x] 5.6 Ensure cancellation returns to the previous menu or exits cleanly without partial actions.

## 6. Shell Integration

- [x] 6.1 Implement `treeflow shell-init powershell` with a PowerShell 7+ function for entering selected worktrees.
- [x] 6.2 Implement `treeflow shell-init zsh` with a zsh function for entering selected worktrees.
- [x] 6.3 Implement `treeflow shell-init bash` with a Git Bash-compatible function for entering selected worktrees.
- [x] 6.4 Implement path-selection mode that prints only the final absolute path to stdout and sends interactive UI output to stderr.
- [x] 6.5 Implement safe quoting and path handling tests for spaces and Windows/POSIX separators.
- [x] 6.6 Implement normal open fallback using `terminalCommand` or a child shell when shell integration is not active.

## 7. Distribution and Updates

- [x] 7.1 Configure package build output, npm files, executable permissions, and package smoke tests.
- [x] 7.2 Implement non-blocking npm registry update checks controlled by `checkForUpdates`.
- [x] 7.3 Rate-limit update checks using user-level metadata and skip them when disabled.
- [x] 7.4 Document installation, first-run language setup, shell integration setup, and example `.treeflow/settings.json`.

## 8. Verification

- [x] 8.1 Add unit tests for settings validation, i18n fallback, path template resolution, and Git output parsing.
- [x] 8.2 Add integration tests for worktree creation, listing, removal, copy patterns, and post-create commands using temporary Git repositories.
- [x] 8.3 Add shell integration smoke tests or scripted fixtures for PowerShell, zsh, and Git Bash where available.
- [x] 8.4 Run build, typecheck, tests, and package smoke verification before marking the change implementation complete.
