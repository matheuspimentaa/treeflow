import { describe, expect, test } from "vitest";
import { createI18n, supportedLanguages } from "./i18n.js";

describe("i18n", () => {
  test("supports English and Brazilian Portuguese", () => {
    expect(supportedLanguages).toEqual(
      expect.arrayContaining([
        { code: "en", label: "English" },
        { code: "pt-BR", label: "Português (Brasil)" }
      ])
    );
  });

  test("translates known messages using the active locale", () => {
    expect(createI18n("pt-BR").t("main.title")).toBe("Treeflow");
    expect(createI18n("pt-BR").t("main.create")).toBe("Criar novo worktree");
    expect(createI18n("en").t("main.create")).toBe("Create new worktree");
  });

  test("falls back to English for missing keys or locales", () => {
    expect(createI18n("fr-FR").t("main.create")).toBe("Create new worktree");
    expect(createI18n("pt-BR").t("missing.key")).toBe("missing.key");
  });
});
