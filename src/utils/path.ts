export function joinPath(...components: string[]): string {
  return PathUtils.join(...components);
}

export async function dirExists(path: string): Promise<boolean> {
  if (!path) {
    return false;
  }
  try {
    if (!(await IOUtils.exists(path))) {
      return false;
    }
    const info = await IOUtils.stat(path);
    return info.type === "directory";
  } catch (e) {
    ztoolkit.log("[dirExists]", e);
    return false;
  }
}

export async function ensureDir(path: string): Promise<boolean> {
  if (!path) {
    return false;
  }
  try {
    await IOUtils.makeDirectory(path, {
      createAncestors: true,
      ignoreExisting: true,
    });
    return await dirExists(path);
  } catch (e) {
    ztoolkit.log("[ensureDir]", e);
    return false;
  }
}

export function resolveBaseDir(
  vaultDir: string,
  configuredBasePath: string,
): string | null {
  const trimmed = configuredBasePath.trim();
  if (!trimmed) {
    return vaultDir;
  }
  try {
    if (PathUtils.isAbsolute(trimmed)) {
      return trimmed;
    }
  } catch {
    // Fall through to relative path handling
  }

  const segments = trimmed
    .split(/[/\\]+/)
    .filter((s) => s.length > 0 && s !== ".");
  if (segments.length === 0) {
    return vaultDir;
  }
  if (segments.includes("..")) {
    return null;
  }
  return PathUtils.join(vaultDir, ...segments);
}
