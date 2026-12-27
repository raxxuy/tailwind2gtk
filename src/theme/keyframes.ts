import type { ResolvedConfig } from "../types/config";
import type { KeyframeStep } from "../types/css";

const serializeStep = ({ selector, declarations }: KeyframeStep): string => {
  const body = declarations
    .map(({ property, value }) => `    ${property}: ${value};`)
    .join("\n");

  return `  ${selector} {\n${body}\n  }`;
};

export const generateKeyframes = (config: ResolvedConfig): string =>
  Object.entries(config.extra.keyframes)
    .map(
      ([name, steps]) =>
        `@keyframes ${name} {\n${steps.map(serializeStep).join("\n")}\n}`,
    )
    .join("\n");
