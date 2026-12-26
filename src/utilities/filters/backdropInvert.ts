import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropInvertValue = (utility: string): string | null => {
  if (utility === "backdrop-invert") return "invert(100%)";

  const match = utility.match(/^backdrop-invert-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `invert(${resolved})`;
};

export const resolveBackdropInvert = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropInvertValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-invert": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
