import { resolveNumber } from "../../resolvers/number";
import { resolveSidedProperty } from "../../resolvers/sided";
import type { StyleRule, UtilityResolverProps } from "../../types";

const BORDER_SPACING_PROPERTY_MAP: Record<string, string[]> = {
  "border-spacing": ["--tw-border-spacing-x", "--tw-border-spacing-y"],
  "border-spacing-x": ["--tw-border-spacing-x"],
  "border-spacing-y": ["--tw-border-spacing-y"],
} as const;

export const resolveBorderSpacing = ({
  utility,
  config,
}: UtilityResolverProps): StyleRule | null => {
  const properties = resolveSidedProperty({
    utility,
    sideMap: BORDER_SPACING_PROPERTY_MAP,
    resolveValue: (v) => resolveNumber(v, { tokens: config.extra.spacing }),
  });

  return properties
    ? {
        properties: {
          ...properties,
          "border-spacing":
            "var(--tw-border-spacing-x) var(--tw-border-spacing-y)",
        },
      }
    : null;
};
