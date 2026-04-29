import { spawn } from "node:child_process";

export async function runPostCreateCommands(
  commands: string[],
  cwd: string
): Promise<{ ok: boolean; ran: string[]; failedCommand?: string; exitCode?: number | null }> {
  const ran: string[] = [];

  for (const command of commands) {
    ran.push(command);
    const exitCode = await runCommand(command, cwd);
    if (exitCode !== 0) {
      return { ok: false, ran, failedCommand: command, exitCode };
    }
  }

  return { ok: true, ran };
}

function runCommand(command: string, cwd: string): Promise<number | null> {
  return new Promise((resolve) => {
    const child = spawn(command, {
      cwd,
      shell: true,
      stdio: "inherit",
      windowsHide: true
    });

    child.on("close", (code) => resolve(code));
    child.on("error", () => resolve(1));
  });
}
