## ADDED Requirements

### Requirement: npm package executable
Treeflow SHALL be distributed as an npm package that exposes a `treeflow` executable command.

#### Scenario: Package is installed globally
- **WHEN** the user installs the package globally with npm
- **THEN** the `treeflow` command is available from the terminal

#### Scenario: Package is run through npx
- **WHEN** the user runs Treeflow through an npm package runner
- **THEN** the interactive TUI can start without requiring a global install

### Requirement: Cross-platform runtime support
Treeflow SHALL support Windows, macOS, and Linux with Node.js on active LTS versions supported by the package.

#### Scenario: User runs on Windows PowerShell 7+
- **WHEN** the user runs `treeflow` in PowerShell 7 or newer
- **THEN** Treeflow runs without shell-specific crashes

#### Scenario: User runs on zsh
- **WHEN** the user runs `treeflow` in zsh on macOS or Linux
- **THEN** Treeflow runs without shell-specific crashes

#### Scenario: User runs on Git Bash
- **WHEN** the user runs `treeflow` in Git Bash on Windows
- **THEN** Treeflow runs without shell-specific crashes

### Requirement: Lightweight package
Treeflow SHALL avoid unnecessary heavyweight runtime dependencies and keep startup fast for interactive terminal use.

#### Scenario: User opens the main menu
- **WHEN** the user runs `treeflow` in a repository
- **THEN** the main menu appears without running network calls or long background work first

### Requirement: Update checks
Treeflow SHALL support optional update checks controlled by settings.

#### Scenario: Update checks are enabled
- **WHEN** `checkForUpdates` is true and the check interval has elapsed
- **THEN** Treeflow checks the npm registry non-blockingly and reports a newer version when available

#### Scenario: Update checks are disabled
- **WHEN** `checkForUpdates` is false
- **THEN** Treeflow does not check the npm registry for updates

### Requirement: Installation-friendly setup
Treeflow SHALL avoid mandatory interactive prompts during npm installation and perform language setup during first interactive execution.

#### Scenario: Package installs in a non-interactive environment
- **WHEN** npm installs Treeflow without an interactive TTY
- **THEN** installation completes without waiting for language input

#### Scenario: User runs Treeflow after installation
- **WHEN** the user runs Treeflow interactively for the first time after installation
- **THEN** Treeflow starts the language setup flow before the main menu
