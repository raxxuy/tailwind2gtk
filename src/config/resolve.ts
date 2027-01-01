import {
  extractApplyRules,
  extractKeyframes,
  extractThemeVariables,
} from "../css/extract";
import type { ResolvedConfig } from "../types/config";
import { defaults } from "./defaults";
import { mergeThemeVariables } from "./merge";

export const resolveConfig = (css: string): ResolvedConfig => {
  const vars = extractThemeVariables(css);
  const applyRules = extractApplyRules(css);
  const keyframes = extractKeyframes(css);
  const merged = mergeThemeVariables(vars, defaults);

  merged.extra.apply = {
    ...merged.extra.apply,
    ...applyRules,
  };

  merged.extra.keyframes = {
    ...merged.extra.keyframes,
    ...keyframes,
  };

  merged.extra.spacing = Object.fromEntries(
    vars
      .filter(({ name }) => name.startsWith("--spacing-"))
      .map(({ name, value }) => [name.slice("--spacing-".length), value]),
  );

  return merged;
};
