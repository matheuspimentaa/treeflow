import { constants } from "node:fs";
import { access, copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import fg from "fast-glob";
import { minimatch } from "minimatch";

export function shouldCopyPath(relativePath: string, copyPatterns: string[], ignorePatterns: string[]): boolean {
  const normalized = toGlobPath(relativePath);
  const copied = copyPatterns.some((pattern) => matches(normalized, pattern));
  if (!copied) {
    return false;
  }
  return !ignorePatterns.some((pattern) => matches(normalized, pattern));
}

export async function copyMatchingFiles(options: {
  sourceDir: string;
  targetDir: string;
  copyPatterns: string[];
  ignorePatterns: string[];
}): Promise<{ copied: string[]; skippedExisting: string[] }> {
  const allFiles = await fg(["**/*"], {
    cwd: options.sourceDir,
    dot: true,
    onlyFiles: true,
    unique: true
  });
  const copied: string[] = [];
  const skippedExisting: string[] = [];

  for (const relativePath of allFiles.sort()) {
    if (!shouldCopyPath(relativePath, options.copyPatterns, options.ignorePatterns)) {
      continue;
    }

    const source = path.join(options.sourceDir, relativePath);
    const target = path.join(options.targetDir, relativePath);
    if (await exists(target)) {
      skippedExisting.push(toGlobPath(relativePath));
      continue;
    }

    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(source, target, constants.COPYFILE_EXCL);
    copied.push(toGlobPath(relativePath));
  }

  return { copied, skippedExisting };
}

function matches(relativePath: string, pattern: string): boolean {
  const normalizedPattern = toGlobPath(pattern);
  return (
    minimatch(relativePath, normalizedPattern, { dot: true, windowsPathsNoEscape: true }) ||
    (normalizedPattern.startsWith("**/") &&
      minimatch(relativePath, normalizedPattern.slice(3), { dot: true, windowsPathsNoEscape: true }))
  );
}

function toGlobPath(value: string): string {
  return value.replaceAll(path.sep, "/").replaceAll("\\", "/");
}

async function exists(target: string): Promise<boolean> {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}
