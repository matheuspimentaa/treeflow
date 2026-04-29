import path from "node:path";

export function safePathSegment(value: string): string {
  return value
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    || "worktree";
}

export function resolvePathTemplate(
  template: string,
  context: { repoRoot: string; worktreeName: string; branchName: string }
): string {
  const repoRoot = path.resolve(context.repoRoot);
  const repoName = path.basename(repoRoot);
  const branchSegment = safePathSegment(context.branchName || context.worktreeName);
  const worktreeSegment = safePathSegment(context.worktreeName);
  const interpolated = template
    .replaceAll("$BASE_PATH", repoName)
    .replaceAll("$BRANCH_NAME", branchSegment)
    .replaceAll("$WORKTREE_PATH", worktreeSegment);

  if (path.isAbsolute(interpolated)) {
    return path.resolve(interpolated);
  }
  return path.resolve(path.dirname(repoRoot), interpolated);
}
