export type LocaleCode = "en" | "pt-BR";
type Messages = Record<string, string>;

export const supportedLanguages = [
  { code: "en", label: "English" },
  { code: "pt-BR", label: "Português (Brasil)" }
] as const;

export const messages: Record<LocaleCode, Messages> = {
  en: {
    "app.name": "Treeflow",
    "main.title": "Treeflow",
    "main.create": "Create new worktree",
    "main.list": "List worktrees",
    "main.delete": "Delete worktrees",
    "main.settings": "Settings",
    "main.exit": "Exit",
    "settings.activePath": "Settings file",
    "settings.create": "Create settings file",
    "settings.open": "Open settings file",
    "worktree.open": "Open in terminal",
    "worktree.remove": "Remove worktree",
    "worktree.created": "Created",
    "worktree.removed": "Removed",
    "confirm.yes": "Yes",
    "confirm.no": "No",
    "errors.notGitRepo": "Treeflow must be run inside a Git repository.",
    "errors.branchCheckedOut": "That branch is already checked out in another worktree.",
    "errors.postCreateFailed": "Post-create command failed",
    "create.name": "Worktree name",
    "create.sourceBranch": "Source branch",
    "create.newBranch": "New branch name (leave blank to use source branch)",
    "create.retry": "Return to create flow?",
    "branches.filter": "Filter branches (optional)",
    "branches.empty": "No branches found.",
    "worktrees.empty": "No worktrees found.",
    "summary.title": "Summary",
    "summary.copied": "Copied",
    "summary.skippedExisting": "Skipped existing",
    "summary.postCreate": "Post-create",
    "language.choose": "Choose your language"
  },
  "pt-BR": {
    "app.name": "Treeflow",
    "main.title": "Treeflow",
    "main.create": "Criar novo worktree",
    "main.list": "Listar worktrees",
    "main.delete": "Deletar worktrees",
    "main.settings": "Configurações",
    "main.exit": "Sair",
    "settings.activePath": "Arquivo de configurações",
    "settings.create": "Criar arquivo de configurações",
    "settings.open": "Abrir arquivo de configurações",
    "worktree.open": "Abrir no terminal",
    "worktree.remove": "Remover worktree",
    "worktree.created": "Criado",
    "worktree.removed": "Removido",
    "confirm.yes": "Sim",
    "confirm.no": "Não",
    "errors.notGitRepo": "Treeflow precisa rodar dentro de um repositório Git.",
    "errors.branchCheckedOut": "Essa branch já está aberta em outro worktree.",
    "errors.postCreateFailed": "Comando pós-criação falhou",
    "create.name": "Nome do worktree",
    "create.sourceBranch": "Branch de origem",
    "create.newBranch": "Nome da nova branch (deixe vazio para usar a branch de origem)",
    "create.retry": "Voltar para o fluxo de criação?",
    "branches.filter": "Filtrar branches (opcional)",
    "branches.empty": "Nenhuma branch encontrada.",
    "worktrees.empty": "Nenhum worktree encontrado.",
    "summary.title": "Resumo",
    "summary.copied": "Copiados",
    "summary.skippedExisting": "Ignorados por já existirem",
    "summary.postCreate": "Pós-criação",
    "language.choose": "Escolha seu idioma"
  }
};

export function createI18n(locale: string): { locale: LocaleCode; t: (key: string) => string } {
  const activeLocale = normalizeLocale(locale);
  return {
    locale: activeLocale,
    t(key: string) {
      return messages[activeLocale][key] ?? messages.en[key] ?? key;
    }
  };
}

export function normalizeLocale(locale: string | undefined): LocaleCode {
  if (locale === "pt-BR" || locale?.toLowerCase() === "pt-br") {
    return "pt-BR";
  }
  if (locale === "en" || locale?.toLowerCase().startsWith("en")) {
    return "en";
  }
  return "en";
}
