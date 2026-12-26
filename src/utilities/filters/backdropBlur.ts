import { resolveToken } from "../../resolvers/token";
import type {
  ResolvedConfig,
  StyleRule,
  UtilityResolverProps,
} from "../../types";

const resolveBackdropBlurValue = (
  utility: string,
  config: ResolvedConfig,
): string | null => {
  if (utility === "backdrop-blur") return "blur(8px)";
  if (utility === "backdrop-blur-none") return "initial";

  const match = utility.match(/^backdrop-blur-(.*)$/);
  if (!match) return null;

  const resolved = resolveToken({
    value: match[1],
    tokenMap: config.blur,
    formatVar: (v) => `var(--blur-${v})`,
  });

  return resolved && `blur(${resolved})`;
};

export const resolveBackdropBlur = ({
  utility,
  config,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropBlurValue(utility, config);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-blur": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
