import type { StyleRule, UtilityResolverProps } from "../../types";

const STYLE_SET = new Set(["solid", "dashed", "dotted", "double", "none"]);

export const resolveOutlineStyle = ({
  utility,
}: UtilityResolverProps): StyleRule | null => {
  if (utility === "outline-hidden") {
    return {
      properties: {
        "--tw-outline-style": "none",
        "outline-style": "none",
      },
    };
  }

  const match = utility.match(/^outline-(.+)$/);
  if (!match) return null;

  if (STYLE_SET.has(match[1])) {
    return {
      properties: {
        "--tw-outline-style": match[1],
        "outline-style": match[1],
      },
    };
  }

  return null;
};
