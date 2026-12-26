import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropContrastValue = (utility: string): string | null => {
  const match = utility.match(/^backdrop-contrast-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `contrast(${resolved})`;
};

export const resolveBackdropContrast = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropContrastValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-contrast": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
