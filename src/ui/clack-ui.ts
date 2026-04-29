import * as clack from "@clack/prompts";
import type { PromptUi, SelectOption } from "./ui.js";

export class ClackUi implements PromptUi {
  intro(title: string): void {
    clack.intro(title);
  }

  outro(message: string): void {
    clack.outro(message);
  }

  async text(
    message: string,
    options: { placeholder?: string; defaultValue?: string; required?: boolean } = {}
  ): Promise<string | null> {
    const value = await clack.text({
      message,
      placeholder: options.placeholder,
      defaultValue: options.defaultValue,
      validate: options.required
        ? (input) => (input.trim() ? undefined : "Required")
        : undefined
    });
    return clack.isCancel(value) ? null : value;
  }

  async select<T extends string>(message: string, options: SelectOption<T>[]): Promise<T | null> {
    const value = await clack.select({
      message,
      options: options as never,
      maxItems: 12
    });
    return clack.isCancel(value) ? null : (value as T);
  }

  async confirm(
    message: string,
    options: { initialValue?: boolean; active?: string; inactive?: string } = {}
  ): Promise<boolean | null> {
    const value = await clack.confirm({
      message,
      initialValue: options.initialValue,
      active: options.active,
      inactive: options.inactive
    });
    return clack.isCancel(value) ? null : value;
  }

  note(message: string, title?: string): void {
    clack.note(message, title);
  }

  info(message: string): void {
    clack.log.info(message);
  }

  success(message: string): void {
    clack.log.success(message);
  }

  warn(message: string): void {
    clack.log.warn(message);
  }

  error(message: string): void {
    clack.log.error(message);
  }
}
