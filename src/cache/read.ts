import type { CacheOptions } from "../types";

export const readCache = (
  path: string,
  options: CacheOptions,
): Record<string, string> => {
  const raw = options.readFile(path);
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};
