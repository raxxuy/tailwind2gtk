import type { ResolvedConfig } from "../types";
import { resolveToken } from "./token";

const COLOR_FUNC_PATTERN =
  /^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i;
const HEX_PATTERN = /^#[0-9a-f]{3,8}$/i;
const COLOR_FN_RE = /rgba?\((?:[^()]|\([^()]*\))+\)/g;

const statics: Record<string, string> = {
  inherit: "inherit",
  current: "currentColor",
  transparent: "transparent",
};

export const parseAlphaSuffix = (
  utility: string,
): { base: string; alpha: string | null } => {
  const match = utility.match(/^(.+)\/(\d+(?:\.\d+)?)$/);

  if (!match) {
    return {
      base: utility,
      alpha: null,
    };
  }

  return {
    base: match[1],
    alpha: match[2],
  };
};

export const injectColorVar = (
  value: string,
  varName: string,
  alpha?: string,
): string =>
  value.replace(COLOR_FN_RE, (match) => {
    const color = alpha ? `oklab(from ${match} l a b / ${alpha}%)` : match;
    return `var(${varName}, ${color})`;
  });

export const looksLikeColor = (value: string): boolean =>
  HEX_PATTERN.test(value) || COLOR_FUNC_PATTERN.test(value);

export const resolveColor = (
  value: string,
  config: ResolvedConfig,
  extra?: string,
): string | null => {
  if (Object.hasOwn(statics, value)) return statics[value];

  const { base, alpha } = parseAlphaSuffix(value);

  const color = resolveToken({
    value: base,
    tokenMap: config.color,
    formatVar: (name) => `var(--color-${name})`,
    extra,
    validator: looksLikeColor,
  });

  if (!color || !alpha) return color;
  return `oklch(from ${color} l c h / ${alpha}%)`;
};
