import { resolveNumber } from "../../resolvers/number";
import type { StyleRule, UtilityResolverProps } from "../../types/core";

export const resolveMinHeight = ({
  utility,
  config,
}: UtilityResolverProps): StyleRule | null => {
  const match = utility.match(/^min-h-(.+)$/);
  if (!match) return null;

  const resolved = resolveNumber(match[1], { tokens: config.extra.spacing });
  if (!resolved) return null;

  return {
    properties: { "min-height": resolved },
  };
};
