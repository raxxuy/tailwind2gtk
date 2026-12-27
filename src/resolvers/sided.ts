import { splitSign } from "./sign";

interface SidedPropertyResolverProps<T, P extends string = string> {
  allowBare?: boolean;
  allowNegative?: boolean;
  formatProperty?: (property: P, resolved: T) => T;
  resolveValue: (value: string) => T | null;
  sideMap: Record<string, P[]>;
  utility: string;
}

export const resolveSidedProperty = <T, P extends string = string>({
  utility,
  sideMap,
  resolveValue,
  allowNegative = false,
  allowBare = false,
  formatProperty,
}: SidedPropertyResolverProps<T, P>): Record<string, T> | null => {
  const { negative, raw, sign } = splitSign(utility);
  if (negative && !allowNegative) return null;

  const prefixes = Object.keys(sideMap).sort((a, b) => b.length - a.length);
  const isBare = allowBare && prefixes.includes(raw);

  const prefix = isBare
    ? raw
    : prefixes.find((candidate) => raw.startsWith(`${candidate}-`));

  if (prefix === undefined) return null;

  const resolved = resolveValue(
    isBare ? "" : `${sign}${raw.slice(prefix.length + 1)}`,
  );
  if (!resolved) return null;

  return Object.fromEntries(
    sideMap[prefix].map((property) => [
      property,
      formatProperty ? formatProperty(property, resolved) : resolved,
    ]),
  );
};
