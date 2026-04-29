## Why

Developers who use Git worktrees need a fast, pleasant way to create, inspect, enter, and remove worktrees without remembering several Git commands or manually copying local project files. This change introduces Treeflow as a lightweight Node.js TUI that works smoothly across PowerShell 7+, zsh, and Git Bash on Windows, macOS, and Linux.

## What Changes

- Add a distributable npm CLI named Treeflow for managing Git worktrees from a terminal UI.
- Add guided flows to create new worktrees, list existing worktrees, open a selected worktree, and remove worktrees.
- Add shell integration so users can move their current terminal session into a selected worktree instead of only launching a child process.
- Add repository-level `.treeflow/settings.json` configuration for copy patterns, ignore patterns, path templates, post-create commands, terminal commands, branch deletion behavior, and update checks.
- Add default configuration values based on common Git and Node.js project hygiene.
- Add an i18n system with Portuguese (pt-BR) and English (en), including persistent language selection and an extension path for future locales.
- Add cross-platform packaging as an npm package with a stable CLI entry point and update checking.

## Capabilities

### New Capabilities

- `worktree-lifecycle`: Guided TUI workflows for creating, listing, opening, and deleting Git worktrees.
- `treeflow-settings`: Repository and user settings that control copy behavior, ignore behavior, path generation, post-create commands, terminal commands, branch deletion, and update checks.
- `shell-integration`: Cross-shell integration for PowerShell 7+, zsh, and Git Bash that can change the user's current shell directory to a selected worktree.
- `localization`: Internationalization and persistent language selection for pt-BR and en with an extensible locale structure.
- `npm-distribution`: npm package distribution, executable entry points, platform compatibility, and update checking.

### Modified Capabilities

- None.

## Impact

- Adds a Node.js/TypeScript CLI application and its package metadata.
- Adds terminal UI dependencies, Git command wrappers, config file handling, i18n resources, shell integration scripts, and test coverage.
- Requires careful handling of path separators, shell quoting, ANSI output, subprocess behavior, and Git worktree constraints across Windows, macOS, and Linux.
