import { resolveToken } from "../../resolvers/token";
import type { StyleRule, UtilityResolverProps } from "../../types";

const resolveBackdropFilterValue = (utility: string): string | null => {
  if (utility === "backdrop-filter-none") return "none";

  const match = utility.match(/^backdrop-filter-(.*)$/);
  if (!match) return null;

  return resolveToken({
    value: match[1],
  });
};

export const resolveBackdropFilter = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  const value = resolveBackdropFilterValue(utility);
  if (!value) return null;

  return {
    properties: {
      "backdrop-filter": value,
    },
  };
};
