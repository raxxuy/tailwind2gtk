import type {
  ApplyRule,
  CSSVariable,
  KeyframeDeclaration,
  KeyframeStep,
} from "../types/css";

const VAR_DECL_RE = /(--[\w-]+)\s*:\s*([^;]+);/g;
const KEYFRAMES_RE =
  /@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g;
const KEYFRAME_STEP_RE = /([^{}]+)\{([^{}]*)\}/g;
const APPLY_TOKEN_RE =
  /\}|@apply\s+([^;]+);|@[\w-]+[^{;]*([{;])|([^{}\s][^{}]*)\{/g;

const findBlockEnd = (css: string, start: number): number => {
  const openBraces = ["{"];

  for (const { 0: brace, index } of css.slice(start).matchAll(/[{}]/g)) {
    if (brace === "{") openBraces.push(brace);
    else openBraces.pop();

    if (openBraces.length === 0) return start + index + 1;
  }

  return css.length;
};

const getThemeBlocks = (css: string): string[] => {
  const match = /@theme\s*\{/.exec(css);
  if (!match) return [];

  const start = match.index + match[0].length;
  const end = findBlockEnd(css, start);

  return [css.slice(start, end - 1), ...getThemeBlocks(css.slice(end))];
};

export const extractThemeVariables = (css: string): CSSVariable[] =>
  getThemeBlocks(css).flatMap((body) =>
    [...body.matchAll(VAR_DECL_RE)].map(([, name, value]) => ({
      name,
      value: value.trim(),
    })),
  );

const parseDeclaration = (declaration: string): KeyframeDeclaration => {
  const [property, ...value] = declaration.split(":");

  return {
    property: property.trim(),
    value: value.join(":").trim(),
  };
};

const parseKeyframeSteps = (body: string): KeyframeStep[] =>
  [...body.matchAll(KEYFRAME_STEP_RE)].map(([, selector, declarations]) => ({
    selector: selector.trim(),
    declarations: declarations
      .trim()
      .split(";")
      .filter(Boolean)
      .map(parseDeclaration),
  }));

export const extractKeyframes = (css: string): Record<string, KeyframeStep[]> =>
  Object.fromEntries(
    getThemeBlocks(css).flatMap((body) =>
      [...body.matchAll(KEYFRAMES_RE)].map(([, name, steps]) => [
        name,
        parseKeyframeSteps(steps),
      ]),
    ),
  );

const stripComments = (css: string): string =>
  css.replace(/\/\*[\s\S]*?\*\//g, "");

const normalizeChildKey = (raw: string): string => {
  const selector = raw.trim();
  if (/^[>+~]/.test(selector)) return `& ${selector}`;
  if (selector.startsWith(":")) return `&${selector}`;
  return selector;
};

export const extractApplyRules = (
  rawCss: string,
): Record<string, ApplyRule> => {
  const css = stripComments(rawCss);
  const tokenRe = new RegExp(APPLY_TOKEN_RE);

  const root: ApplyRule = {
    classes: [],
    children: {},
  };

  const stack = [root];

  while (stack.length > 0) {
    const match = tokenRe.exec(css);
    if (!match) break;

    const [token, classes, atRuleEnd, selector] = match;
    const node = stack[stack.length - 1];

    if (token === "}") {
      stack.pop();
      continue;
    }

    if (classes) {
      node.classes.push(...classes.trim().split(/\s+/));
      continue;
    }

    if (atRuleEnd === "{") {
      tokenRe.lastIndex = findBlockEnd(css, tokenRe.lastIndex);
      continue;
    }

    if (!selector) continue;

    const key =
      node === root
        ? selector.trim().replace(/^\./, "")
        : normalizeChildKey(selector);

    node.children[key] ??= {
      classes: [],
      children: {},
    };

    stack.push(node.children[key]);
  }

  return root.children;
};
