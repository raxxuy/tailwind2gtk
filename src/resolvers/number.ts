import { parseArbitrary } from "./arbitrary";
import { splitSign } from "./sign";
import { unwrapVarRef } from "./token";

const NUMBER_RE = /^\d*\.?\d+$/;

interface ResolveNumberOptions {
  extra?: string;
  px?: boolean;
  spacing?: boolean;
  tokens?: Record<string, string>;
  unit?: string;
}

export const resolveNumber = (
  value: string,
  {
    extra,
    px = true,
    spacing = true,
    tokens = {},
    unit = "",
  }: ResolveNumberOptions = {},
): string | null => {
  const { negative, raw, sign } = splitSign(value);

  const token = raw.replace(".", "_");
  if (Object.hasOwn(tokens, token)) {
    return negative
      ? `calc(var(--spacing-${token}) * -1)`
      : `var(--spacing-${token})`;
  }

  if (px && raw === "px") return `${sign}1px`;

  const arbitrary = parseArbitrary(raw);
  if (arbitrary) return negative ? `calc(${arbitrary} * -1)` : arbitrary;

  const varRef = unwrapVarRef(raw, extra);
  if (varRef) return negative ? `calc(var(${varRef}) * -1)` : `var(${varRef})`;

  if (!NUMBER_RE.test(raw)) return null;
  const num = Number(raw);

  if (spacing) return `calc(var(--spacing) * ${negative ? -num : num})`;
  return negative ? `calc(${num}${unit} * -1)` : `${num}${unit}`;
};
