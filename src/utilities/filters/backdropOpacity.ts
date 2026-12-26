import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropOpacityValue = (utility: string): string | null => {
  const match = utility.match(/^backdrop-opacity-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `opacity(${resolved})`;
};

export const resolveBackdropOpacity = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropOpacityValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-opacity": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
