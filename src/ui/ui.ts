export interface SelectOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export interface PromptUi {
  intro(title: string): void;
  outro(message: string): void;
  text(message: string, options?: { placeholder?: string; defaultValue?: string; required?: boolean }): Promise<string | null>;
  select<T extends string>(message: string, options: SelectOption<T>[]): Promise<T | null>;
  confirm(message: string, options?: { initialValue?: boolean; active?: string; inactive?: string }): Promise<boolean | null>;
  note(message: string, title?: string): void;
  info(message: string): void;
  success(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}
