## ADDED Requirements

### Requirement: Repository settings file
Treeflow SHALL read repository settings from `.treeflow/settings.json` at the repository root and create it with defaults when requested or needed.

#### Scenario: Settings file exists
- **WHEN** Treeflow starts inside a repository with `.treeflow/settings.json`
- **THEN** Treeflow loads and validates the settings before running worktree actions

#### Scenario: Settings file is missing
- **WHEN** Treeflow needs repository settings and the file does not exist
- **THEN** Treeflow uses built-in defaults and offers to create `.treeflow/settings.json`

### Requirement: Default repository settings
Treeflow SHALL provide safe default settings for copy patterns, ignore patterns, path template, post-create commands, terminal command, delete-branch behavior, and update checks.

#### Scenario: Treeflow creates default settings
- **WHEN** Treeflow writes `.treeflow/settings.json`
- **THEN** the file includes default `copyPatterns`, `ignorePatterns`, `pathTemplate`, `postCreateCommands`, `terminalCommand`, `deleteBranchWithWorktree`, and `checkForUpdates` keys

### Requirement: Copy patterns
Treeflow SHALL copy files from the source worktree to the new worktree when their relative paths match `copyPatterns` and do not match `ignorePatterns`.

#### Scenario: Matched file is copied
- **WHEN** `.env.local` exists in the source worktree and `.env*` is configured in `copyPatterns`
- **THEN** Treeflow copies `.env.local` to the same relative path in the new worktree

#### Scenario: Ignored file is not copied
- **WHEN** a path matches both `copyPatterns` and `ignorePatterns`
- **THEN** Treeflow does not copy that path

### Requirement: Default copy and ignore patterns
Treeflow SHALL include default copy patterns for common local project files and default ignore patterns for dependencies, build output, Git internals, caches, and operating system metadata.

#### Scenario: Defaults are generated
- **WHEN** Treeflow creates default settings
- **THEN** `copyPatterns` includes entries such as `.env`, `.env.*`, `.vscode/settings.json`, `.vscode/launch.json`, `.vscode/tasks.json`, `.vscode/extensions.json`, `.npmrc`, and `.yarnrc.yml`

#### Scenario: Defaults ignore generated files
- **WHEN** Treeflow creates default settings
- **THEN** `ignorePatterns` includes entries such as `**/node_modules/**`, `**/dist/**`, `**/build/**`, `**/.git/**`, `**/Thumbs.db`, and `**/.DS_Store`

### Requirement: Path template
Treeflow SHALL resolve new worktree paths using the configured `pathTemplate` and available variables.

#### Scenario: Path template resolves
- **WHEN** `pathTemplate` is `$BASE_PATH.worktree/$BRANCH_NAME`, the repository name is `app`, and the new branch is `feature/a`
- **THEN** Treeflow resolves the worktree under `app.worktree/feature-a` using a filesystem-safe branch segment

#### Scenario: Resolved path already exists
- **WHEN** the resolved worktree path already exists
- **THEN** Treeflow stops before running Git and displays a localized collision error

### Requirement: Post-create commands
Treeflow SHALL run configured `postCreateCommands` sequentially after Git worktree creation and file copying.

#### Scenario: Post-create command succeeds
- **WHEN** `postCreateCommands` contains `npm install`
- **THEN** Treeflow runs it from the new worktree directory after copying configured files

#### Scenario: Post-create command fails
- **WHEN** a post-create command exits unsuccessfully
- **THEN** Treeflow stops the remaining post-create commands and displays the failing command

### Requirement: Terminal command setting
Treeflow SHALL use the configured `terminalCommand` when opening a selected worktree from the normal CLI flow.

#### Scenario: Terminal command is configured
- **WHEN** the user opens a worktree and `terminalCommand` is configured
- **THEN** Treeflow runs the command with the resolved worktree path available for interpolation

#### Scenario: Terminal command is empty
- **WHEN** the user opens a worktree and `terminalCommand` is empty
- **THEN** Treeflow starts a child shell in the selected worktree or uses the shell integration path if invoked through an integrated function

### Requirement: Delete branch with worktree setting
Treeflow SHALL honor `deleteBranchWithWorktree` after a worktree is removed.

#### Scenario: Branch deletion is disabled
- **WHEN** `deleteBranchWithWorktree` is false and a worktree is removed
- **THEN** Treeflow leaves the associated branch intact

#### Scenario: Branch deletion is enabled
- **WHEN** `deleteBranchWithWorktree` is true and a worktree with an associated branch is removed
- **THEN** Treeflow attempts a safe branch deletion and reports if Git refuses because the branch is unmerged or protected by repository state

### Requirement: Settings validation
Treeflow SHALL validate settings before applying them and report localized errors for invalid values.

#### Scenario: Invalid settings type
- **WHEN** `copyPatterns` is not an array of strings
- **THEN** Treeflow rejects the settings and explains the invalid key
