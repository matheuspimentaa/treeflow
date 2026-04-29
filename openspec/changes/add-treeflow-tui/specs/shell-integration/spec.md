## ADDED Requirements

### Requirement: Shell initialization output
Treeflow SHALL generate shell initialization snippets for PowerShell 7+, zsh, and Git Bash.

#### Scenario: User requests PowerShell integration
- **WHEN** the user runs `treeflow shell-init powershell`
- **THEN** Treeflow prints a PowerShell-compatible snippet that can be added to the user's PowerShell profile

#### Scenario: User requests zsh integration
- **WHEN** the user runs `treeflow shell-init zsh`
- **THEN** Treeflow prints a zsh-compatible snippet that can be evaluated from `.zshrc`

#### Scenario: User requests Git Bash integration
- **WHEN** the user runs `treeflow shell-init bash`
- **THEN** Treeflow prints a Bash-compatible snippet that works in Git Bash

### Requirement: Current-shell worktree entry
Treeflow SHALL provide an integrated shell function that changes the current parent shell directory to a selected worktree.

#### Scenario: User enters a worktree through shell integration
- **WHEN** the user runs the integrated function and selects a worktree
- **THEN** the parent shell changes directory to the selected worktree path

#### Scenario: User cancels selection
- **WHEN** the user cancels the integrated worktree selection
- **THEN** the parent shell remains in its original directory

### Requirement: Machine-readable path mode
Treeflow SHALL support an internal path-selection mode where stdout contains only the final selected path and all interactive UI output goes to stderr.

#### Scenario: Shell function captures selected path
- **WHEN** the integrated function invokes Treeflow path-selection mode
- **THEN** stdout contains only the selected absolute worktree path with no TUI decoration

#### Scenario: Selection fails
- **WHEN** path-selection mode fails
- **THEN** Treeflow exits non-zero and stdout does not contain a path

### Requirement: Shell-safe path handling
Treeflow SHALL correctly handle paths containing spaces and platform-specific path separators in shell integrations.

#### Scenario: Windows path contains spaces
- **WHEN** the selected worktree path contains spaces on Windows
- **THEN** the PowerShell integration changes directory using a literal path-safe command

#### Scenario: POSIX path contains spaces
- **WHEN** the selected worktree path contains spaces in zsh or Git Bash
- **THEN** the shell integration changes directory without word-splitting the path

### Requirement: Non-integrated fallback
Treeflow SHALL provide a useful open behavior when shell integration is not installed.

#### Scenario: User opens from normal TUI
- **WHEN** the user selects open from the normal `treeflow` TUI
- **THEN** Treeflow opens the selected worktree using `terminalCommand` or a child shell

#### Scenario: Parent-shell cd is requested without integration
- **WHEN** the user asks to enter a worktree in the current shell without shell integration
- **THEN** Treeflow explains how to install the shell integration
