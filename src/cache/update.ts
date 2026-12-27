import { compile } from "../compiler/compile";
import { defaults } from "../config/defaults";
import { resolveConfig } from "../config/resolve";
import { generateApply } from "../theme/apply";
import { generateKeyframes } from "../theme/keyframes";
import { generateRoot } from "../theme/root";
import type { CacheOptions, ResolvedConfig } from "../types/config";
import { drainQueue, enqueue, hasQueued, isWriting, setWriting } from "./queue";
import { readCache } from "./read";

const builtExtendCss = new Map<string, string | null>();

const generateCss = (
  cache: Record<string, string>,
  config: ResolvedConfig,
): string =>
  [
    generateRoot(config),
    generateKeyframes(config),
    generateApply(config),
    ...Object.values(cache),
  ].join("\n");

export const updateCache = async (
  classes: string[],
  options: CacheOptions,
): Promise<void> => {
  enqueue(classes);

  if (isWriting()) return;

  const jsonPath = options.jsonPath ?? "utilities.json";
  const cssPath = options.cssPath ?? "utilities.css";

  const readExtendCss = () =>
    options.extendPath ? options.readFile(options.extendPath) : null;

  const isStale = (extendCss: string | null) =>
    builtExtendCss.get(cssPath) !== extendCss;

  setWriting(true);

  try {
    while (hasQueued() || isStale(readExtendCss())) {
      const pending = drainQueue();
      const extendCss = readExtendCss();
      const stale = isStale(extendCss);
      const cache = readCache(jsonPath, options);

      const toCompile = stale
        ? [...Object.keys(cache), ...pending]
        : pending.filter((cls) => !(cls in cache));

      if (toCompile.length === 0 && !stale) continue;

      const config = extendCss ? resolveConfig(extendCss) : defaults;

      for (const cls of toCompile) cache[cls] = "";
      Object.assign(cache, compile(toCompile, config));

      await options.writeFile(cssPath, generateCss(cache, config));
      await options.writeFile(jsonPath, JSON.stringify(cache, null, 2));
      builtExtendCss.set(cssPath, extendCss);

      options.onCacheUpdate?.(cache, config);
    }
  } finally {
    setWriting(false);
  }
};
