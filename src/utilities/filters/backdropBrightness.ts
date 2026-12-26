import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropBrightnessValue = (utility: string): string | null => {
  const match = utility.match(/^backdrop-brightness-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `brightness(${resolved})`;
};

export const resolveBackdropBrightness = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropBrightnessValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-brightness": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
