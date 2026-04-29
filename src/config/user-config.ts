import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

export interface UserConfig {
  language?: string;
  lastUpdateCheck?: string;
}

export async function loadUserConfig(configDir?: string): Promise<UserConfig> {
  try {
    const raw = await readFile(configPath(configDir), "utf8");
    return JSON.parse(raw) as UserConfig;
  } catch (error) {
    if (error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

export async function saveUserConfig(config: UserConfig, configDir?: string): Promise<void> {
  const target = configPath(configDir);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(config, null, 2)}\n`, "utf8");
}

export async function recordUpdateCheck(configDir: string | undefined, date: Date): Promise<void> {
  const config = await loadUserConfig(configDir);
  await saveUserConfig({ ...config, lastUpdateCheck: date.toISOString() }, configDir);
}

export async function shouldCheckForUpdates(
  configDir: string | undefined,
  now: Date,
  intervalMs: number
): Promise<boolean> {
  const config = await loadUserConfig(configDir);
  if (!config.lastUpdateCheck) {
    return true;
  }
  return now.getTime() - new Date(config.lastUpdateCheck).getTime() >= intervalMs;
}

export function getUserConfigDir(): string {
  if (process.env.TREEFLOW_CONFIG_HOME) {
    return process.env.TREEFLOW_CONFIG_HOME;
  }
  if (process.platform === "win32" && process.env.APPDATA) {
    return path.join(process.env.APPDATA, "Treeflow");
  }
  return path.join(process.env.XDG_CONFIG_HOME ?? path.join(homedir(), ".config"), "treeflow");
}

function configPath(configDir?: string): string {
  return path.join(configDir ?? getUserConfigDir(), "config.json");
}
