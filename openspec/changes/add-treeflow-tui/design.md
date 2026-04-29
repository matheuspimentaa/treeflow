## Context

Treeflow starts from an empty repository and will be built as a Node.js/TypeScript terminal application distributed through npm. The product must feel native in PowerShell 7+, zsh, and Git Bash, while remaining portable across Windows, macOS, and Linux.

The main technical constraint is shell process isolation: a child CLI process cannot change the current directory of its parent shell. Treeflow therefore needs both a normal CLI/TUI entry point and shell-specific integration functions that evaluate the selected worktree path in the parent shell.

## Goals / Non-Goals

**Goals:**

- Provide guided TUI flows for creating, listing, opening, and deleting Git worktrees.
- Provide shell integration for PowerShell 7+, zsh, and Git Bash so a selected worktree can become the current shell directory.
- Store repository behavior in `.treeflow/settings.json` and user behavior such as language in a global config file.
- Support pt-BR and en from the first release with an extensible i18n structure.
- Ship as a lightweight npm package with cross-platform tests and update checks.

**Non-Goals:**

- Replace Git or support non-Git worktree systems.
- Provide a graphical desktop application.
- Force interactive prompts during npm `postinstall`; first-run interactive setup is preferred because npm installs can run in CI or without a TTY.
- Force-delete unmerged branches in the first version.
- Synchronize settings between machines beyond regular Git-tracked repository files.

## Decisions

### Use a prompt-based TUI instead of a full-screen terminal app

Treeflow will use a lightweight prompt-based TUI library and keep flows short, fast, and resilient to terminal quirks. This fits the requested workflows better than a full-screen rendering model and reduces risk in Git Bash and PowerShell.

Alternatives considered:

- Full-screen Ink-style app: richer layout, but higher terminal compatibility and rendering risk.
- Plain prompts with no styling: simpler, but less pleasant and less aligned with the desired experience.

### Split normal CLI behavior from shell-integrated directory changes

The `treeflow` command will provide the regular TUI. Opening a worktree from this mode can launch a child shell in the worktree or run the configured terminal command.

Shell integration will be installed through generated shell snippets:

- PowerShell: `treeflow shell-init powershell`
- zsh: `treeflow shell-init zsh`
- Git Bash: `treeflow shell-init bash`

Those snippets define a function such as `tfcd` that runs a Treeflow selection command, captures the final selected path, and then calls the shell-native `cd`/`Set-Location` in the parent shell.

To keep this reliable, integrated path-selection commands reserve stdout for the final machine-readable path and render prompts/status to stderr.

Alternatives considered:

- Attempting to `cd` inside the Node process: impossible for changing the parent shell.
- Printing `cd <path>` for users to copy manually: portable, but not smooth.
- Always launching a new shell: useful fallback, but does not satisfy "open in this terminal".

### Use Git porcelain output and a Git adapter boundary

Treeflow will wrap Git operations behind a small adapter that executes `git` commands and parses stable output formats such as `git worktree list --porcelain`. This avoids brittle parsing of human-oriented Git output.

Worktree creation will use `git worktree add` with either an existing branch or a newly created branch from a selected source branch. If the user leaves the new branch name blank, Treeflow will attempt to use the selected source branch directly and show a localized recovery path if Git rejects it because that branch is already checked out elsewhere.

Alternatives considered:

- Reimplementing Git repository state reading from files: fragile and unnecessary.
- Always creating a new branch from the worktree name: ergonomic, but conflicts with the requested blank-branch behavior.

### Keep repository settings and user settings separate

Repository settings live in `.treeflow/settings.json` and are intended to be committed. They control project-specific behavior: copy patterns, ignore patterns, path templates, post-create commands, terminal command, delete-branch behavior, and update checks.

User settings live in the OS-appropriate user config location and store personal preferences such as language and update-check timestamps. This prevents one user's language choice from changing the repository behavior for everyone.

Alternatives considered:

- Store everything in `.treeflow/settings.json`: simple, but language and update timestamps are personal.
- Store everything globally: easy for one user, but project behavior would not travel with the repo.

### Treat copy patterns as explicit local-file transfer

After Git creates a worktree, Treeflow copies only files matched by `copyPatterns` and not matched by `ignorePatterns` from the source worktree to the new worktree. Existing files in the target are not overwritten by default. This safely handles local environment files such as `.env*` and editor settings without copying generated artifacts.

Alternatives considered:

- Copy the whole repository and then filter: too slow and unsafe for generated folders.
- Never copy local files: safe, but misses a core workflow benefit.

### Locales are structured resource files

All user-visible strings will come from locale resources keyed by stable message IDs. The runtime chooses the persisted language, falls back from regional locale to base locale when useful, and finally falls back to English.

Alternatives considered:

- Hardcode strings in UI code: faster initially, but blocks maintainable i18n.
- Use runtime machine translation: unpredictable and not suitable for a CLI contract.

## Risks / Trade-offs

- Shell snippets differ by shell -> Keep generated integration small, test quoting on Windows paths with spaces, and document profile installation clearly.
- Prompt libraries can behave differently by terminal -> Prefer short prompt flows, no full-screen assumptions, and smoke-test in PowerShell, zsh, and Git Bash.
- Git branch checkout constraints can surprise users -> Detect failures, explain that a branch may already be checked out, and offer to return to branch-name input.
- Copying secret files may surprise teams -> Copy patterns are explicit, visible in `.treeflow/settings.json`, and should be reviewed before committing.
- Update checks can slow startup or fail offline -> Run checks non-blockingly, rate-limit them, cache timestamps globally, and allow disabling.
- Path templates can collide -> Validate resolved paths before creating worktrees and show a clear error if the target already exists.

## Migration Plan

This is a new project, so no data migration is required. The first implementation should create package scaffolding, then the config/i18n foundation, then Git workflows, then shell integration, and finally packaging/update checks.

Rollback is removing the npm package and deleting any generated shell profile snippets. Git worktrees created by Treeflow remain normal Git worktrees and can be managed with standard Git commands.

## Open Questions

- Should the published npm package be unscoped `treeflow` or a scoped package if the unscoped name is unavailable?
- Should the default path template be `$BASE_PATH.worktree/$BRANCH_NAME` or exactly `$BASE_PATH.worktree` with an implicit worktree-name suffix?
- Should the first release include both `treeflow` and `tf` binaries, or keep `tf` only as a shell function namespace?
