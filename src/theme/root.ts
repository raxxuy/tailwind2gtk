import type { ResolvedConfig } from "../types/config";
import { defaultThemeVariables } from "./defaults";
import { generateVariables } from "./variables";

export const generateRoot = (config: ResolvedConfig): string => {
  const vars = generateVariables(config)
    .map((v) => `  ${v}`)
    .join("\n");

  const resets = Object.entries(defaultThemeVariables)
    .map(([name, value]) => `  --tw-${name}: ${value};`)
    .join("\n");

  return `:root {\n${vars}\n}\n* {\n${resets}\n}`;
};
