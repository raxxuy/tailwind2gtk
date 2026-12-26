import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropSaturateValue = (utility: string): string | null => {
  const match = utility.match(/^backdrop-saturate-(.*)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], {
    fraction: false,
    px: false,
    spacing: false,
    unit: "%",
  });

  return resolved && `saturate(${resolved})`;
};

export const resolveBackdropSaturate = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropSaturateValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-saturate": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
