## ADDED Requirements

### Requirement: Supported languages
Treeflow SHALL support Portuguese (pt-BR) and English (en) for user-visible CLI and TUI text.

#### Scenario: Language is Portuguese
- **WHEN** the persisted language is `pt-BR`
- **THEN** Treeflow displays supported user-visible text in Brazilian Portuguese

#### Scenario: Language is English
- **WHEN** the persisted language is `en`
- **THEN** Treeflow displays supported user-visible text in English

### Requirement: First-run language selection
Treeflow SHALL ask the user to select a language on the first interactive execution when no language preference is stored.

#### Scenario: No language is stored
- **WHEN** the user runs Treeflow interactively for the first time
- **THEN** Treeflow asks the user to choose between Portuguese (pt-BR) and English (en)

#### Scenario: Language is already stored
- **WHEN** the user runs Treeflow after choosing a language
- **THEN** Treeflow skips language selection and uses the stored language

### Requirement: Persistent language preference
Treeflow SHALL persist the selected language in user-level configuration for future executions.

#### Scenario: User selects Portuguese
- **WHEN** the user chooses Portuguese during setup
- **THEN** Treeflow stores `pt-BR` as the user language preference

#### Scenario: User changes language later
- **WHEN** the user changes the language through settings or a language command
- **THEN** Treeflow persists the new language for future executions

### Requirement: Extensible locale resources
Treeflow SHALL store translations in structured locale resources keyed by stable message identifiers.

#### Scenario: New locale is added
- **WHEN** a new locale resource is added with the required message keys
- **THEN** Treeflow can load the locale without changing UI flow code

### Requirement: Locale fallback
Treeflow SHALL fall back to English when a selected locale or message key is unavailable.

#### Scenario: Translation key is missing
- **WHEN** the active locale does not contain a required message key
- **THEN** Treeflow displays the English fallback text
