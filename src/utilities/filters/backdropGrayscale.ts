import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropGrayscaleValue = (utility: string): string | null => {
  if (utility === "backdrop-grayscale") return "grayscale(100%)";

  const match = utility.match(/^backdrop-grayscale-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `grayscale(${resolved})`;
};

export const resolveBackdropGrayscale = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropGrayscaleValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-grayscale": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
