import type { CompoundValue, ResolvedConfig } from "../types/config";
import { isCompoundValue } from "../types/config";
import { defaultVariables } from "./defaults";

const serializeToken = (
  name: string,
  token: string | CompoundValue,
): string[] => {
  if (!isCompoundValue(token)) return [`--${name}: ${token};`];

  const { value, ...modifiers } = token;
  const base = value === undefined ? [] : [`--${name}: ${value};`];

  return [
    ...base,
    ...Object.entries(modifiers).map(
      ([modifier, val]) => `--${name}--${modifier}: ${val};`,
    ),
  ];
};

export const generateVariables = (config: ResolvedConfig): string[] => {
  const variables = Object.entries(config).flatMap(([key, values]) => {
    if (key === "extra") return [];
    if (typeof values === "string") return [`--${key}: ${values};`];

    return Object.entries(
      values as Record<string, string | CompoundValue>,
    ).flatMap(([name, token]) => serializeToken(`${key}-${name}`, token));
  });

  const spacing = Object.entries(config.extra.spacing).map(
    ([name, value]) => `--spacing-${name}: ${value};`,
  );

  const defaults = Object.entries(defaultVariables).map(
    ([name, value]) => `--default-${name}: ${value};`,
  );

  return [...variables, ...spacing, ...defaults];
};
