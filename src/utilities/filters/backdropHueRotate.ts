import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropHueRotateValue = (utility: string): string | null => {
  const match = utility.match(/^(-?)backdrop-hue-rotate-(.*)$/);
  if (!match) return null;

  const [, negative, value] = match;

  const resolved = resolveNumber(`${negative}${value}`, {
    fraction: false,
    px: false,
    spacing: false,
    unit: "deg",
  });

  return resolved && `hue-rotate(${resolved})`;
};

export const resolveBackdropHueRotate = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropHueRotateValue(utility);
  if (!value) return null;

  return {
    properties: {
      "--tw-backdrop-hue-rotate": value,
      "backdrop-filter":
        "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)",
    },
  };
};
