## ADDED Requirements

### Requirement: TUI main menu
Treeflow SHALL provide an interactive terminal UI with actions to create a worktree, list worktrees, delete worktrees, open settings, and exit.

#### Scenario: User opens Treeflow inside a Git repository
- **WHEN** the user runs `treeflow` inside a Git worktree
- **THEN** Treeflow displays the localized main menu with the available worktree actions

#### Scenario: User opens Treeflow outside a Git repository
- **WHEN** the user runs `treeflow` outside a Git repository
- **THEN** Treeflow displays a localized error explaining that a Git repository is required

### Requirement: Create worktree flow
Treeflow SHALL guide the user through creating a new Git worktree by collecting a worktree name, source branch, and optional new branch name.

#### Scenario: User creates a new branch for the worktree
- **WHEN** the user selects create, enters `feature-a` as the worktree name, selects `main` as the source branch, and enters `feature/a` as the new branch name
- **THEN** Treeflow creates a worktree at the resolved path with branch `feature/a` based on `main`

#### Scenario: User leaves new branch name blank
- **WHEN** the user selects create, enters a worktree name, selects `main` as the source branch, and leaves the new branch name blank
- **THEN** Treeflow attempts to create the worktree using `main` as the checked-out branch

#### Scenario: Selected branch is already checked out elsewhere
- **WHEN** Git rejects worktree creation because the selected branch is already checked out in another worktree
- **THEN** Treeflow displays a localized explanation and lets the user return to branch-name input or cancel

### Requirement: Branch source selection
Treeflow SHALL list local branches and remote-tracking branches that can be used as the source for a new worktree.

#### Scenario: Branches are available
- **WHEN** the create flow reaches source branch selection
- **THEN** Treeflow displays selectable branch names from the repository

#### Scenario: User searches branches
- **WHEN** the branch list is long
- **THEN** Treeflow allows the user to type to filter or search branch options

### Requirement: Worktree list display
Treeflow SHALL display existing worktrees using the format `[worktree-name] (branch-name)`.

#### Scenario: Repository has multiple worktrees
- **WHEN** the user selects list worktrees
- **THEN** Treeflow displays each worktree as `[worktree-name] (branch-name)` sorted by path or creation-discoverable order

#### Scenario: Worktree is detached
- **WHEN** a worktree has no branch because it is detached
- **THEN** Treeflow displays the commit or detached status in place of the branch name

### Requirement: Selected worktree actions
Treeflow SHALL show actions for a selected worktree, including opening it and removing it.

#### Scenario: User selects a worktree from the list
- **WHEN** the user selects one worktree from the list view
- **THEN** Treeflow displays actions to open the worktree in the terminal or remove the worktree

### Requirement: Delete worktree flow
Treeflow SHALL provide a delete flow that lists worktrees and asks for explicit confirmation before removal.

#### Scenario: User confirms deletion
- **WHEN** the user selects a worktree in the delete flow and chooses Yes
- **THEN** Treeflow removes that worktree using Git worktree removal

#### Scenario: User cancels deletion
- **WHEN** the user selects a worktree in the delete flow and chooses No
- **THEN** Treeflow leaves the worktree unchanged and returns to the previous menu

### Requirement: Safe Git worktree operations
Treeflow SHALL use Git worktree commands and stable parseable Git output for worktree lifecycle operations.

#### Scenario: Treeflow lists worktrees
- **WHEN** Treeflow reads worktree state
- **THEN** it uses stable Git output such as `git worktree list --porcelain` instead of parsing human-formatted tables

#### Scenario: Git command fails
- **WHEN** a Git command exits unsuccessfully
- **THEN** Treeflow displays a localized error with the failed action and a concise recovery suggestion
