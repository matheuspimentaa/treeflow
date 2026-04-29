export async function getUpdateNotice(options: {
  packageName: string;
  currentVersion: string;
  fetchLatestVersion: () => Promise<string | null>;
}): Promise<string | null> {
  const latest = await options.fetchLatestVersion();
  if (!latest || compareVersions(latest, options.currentVersion) <= 0) {
    return null;
  }
  return `Treeflow ${latest} is available. Current version: ${options.currentVersion}.`;
}

export async function fetchLatestVersion(packageName: string): Promise<string | null> {
  try {
    const response = await fetch(`https://registry.npmjs.org/${encodeURIComponent(packageName)}/latest`);
    if (!response.ok) {
      return null;
    }
    const body = (await response.json()) as { version?: string };
    return body.version ?? null;
  } catch {
    return null;
  }
}

function compareVersions(a: string, b: string): number {
  const aParts = a.split(/[.-]/).map((part) => Number.parseInt(part, 10) || 0);
  const bParts = b.split(/[.-]/).map((part) => Number.parseInt(part, 10) || 0);
  const length = Math.max(aParts.length, bParts.length);
  for (let index = 0; index < length; index += 1) {
    const diff = (aParts[index] ?? 0) - (bParts[index] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }
  return 0;
}
