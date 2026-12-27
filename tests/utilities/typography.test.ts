import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

const NUMERIC =
  "var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,)";

describe("font size", () => {
  it.each([
    [
      "text-sm",
      "font-size: var(--text-sm); line-height: var(--tw-leading, var(--text-sm--line-height));",
    ],
    [
      "text-sm/6",
      "font-size: var(--text-sm); line-height: calc(var(--spacing) * 6);",
    ],
    ["text-sm/[20px]", "font-size: var(--text-sm); line-height: 20px;"],
    ["text-[14px]", "font-size: 14px;"],
    ["text-(length:--s)", "font-size: var(--s);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["text", "text-", "text-nope", "text-sm/"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("text color", () => {
  it.each([
    ["text-red-500", "color: var(--color-red-500);"],
    ["text-red-500/50", "color: oklch(from var(--color-red-500) l c h / 50%);"],
    ["text-transparent", "color: transparent;"],
    ["text-current", "color: currentColor;"],
    ["text-(--c)", "color: var(--c);"],
    ["text-[#fff]", "color: #fff;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["text-nope", "text-red-500/x"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("font", () => {
  it.each([
    ["font-sans", "font-family: var(--font-sans);"],
    ["font-['Inter']", "font-family: 'Inter';"],
    ["font-(family-name:--f)", "font-family: var(--f);"],
    [
      "font-bold",
      "--tw-font-weight: var(--font-weight-bold); font-weight: var(--font-weight-bold);",
    ],
    ["font-[700]", "--tw-font-weight: 700; font-weight: 700;"],
    ["font-(--w)", "--tw-font-weight: var(--w); font-weight: var(--w);"],
    ["font-stretch-condensed", "font-stretch: condensed;"],
    ["font-stretch-50%", "font-stretch: 50%;"],
    ['font-features-["smcp"]', 'font-feature-settings: "smcp";'],
    ["italic", "font-style: italic;"],
    ["not-italic", "font-style: normal;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "font",
    "font-",
    "font-nope",
    "font-700",
    "font-stretch-nope",
    "font-stretch-50",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("spacing", () => {
  it.each([
    [
      "leading-6",
      "--tw-leading: calc(var(--spacing) * 6); line-height: calc(var(--spacing) * 6);",
    ],
    [
      "leading-tight",
      "--tw-leading: var(--leading-tight); line-height: var(--leading-tight);",
    ],
    ["leading-none", "--tw-leading: 1; line-height: 1;"],
    ["tracking-wide", "letter-spacing: var(--tracking-wide);"],
    ["tracking-[1px]", "letter-spacing: 1px;"],
    ["-tracking-wide", "letter-spacing: calc(var(--tracking-wide) * -1);"],
    ["-tracking-[1px]", "letter-spacing: calc(1px * -1);"],
    ["-tracking-(--t)", "letter-spacing: calc(var(--t) * -1);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "leading-",
    "leading-nope",
    "leading--4",
    "tracking-nope",
    "-tracking-nope",
    "tracking--wide",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("decoration and case", () => {
  it.each([
    ["underline", "text-decoration-line: underline;"],
    ["overline", "text-decoration-line: overline;"],
    ["line-through", "text-decoration-line: line-through;"],
    ["no-underline", "text-decoration-line: none;"],
    ["decoration-wavy", "text-decoration-style: wavy;"],
    ["decoration-red-500", "text-decoration-color: var(--color-red-500);"],
    ["uppercase", "text-transform: uppercase;"],
    ["lowercase", "text-transform: lowercase;"],
    ["capitalize", "text-transform: capitalize;"],
    ["normal-case", "text-transform: none;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["decoration-nope", "underlined", "Uppercase"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("numeric variants", () => {
  it.each([
    ["normal-nums", "font-variant-numeric: normal;"],
    ["ordinal", `font-variant-numeric: ${NUMERIC}; --tw-ordinal: ordinal;`],
    [
      "slashed-zero",
      `font-variant-numeric: ${NUMERIC}; --tw-slashed-zero: slashed-zero;`,
    ],
    [
      "lining-nums",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-figure: lining-nums;`,
    ],
    [
      "oldstyle-nums",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-figure: oldstyle-nums;`,
    ],
    [
      "proportional-nums",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-spacing: proportional-nums;`,
    ],
    [
      "tabular-nums",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-spacing: tabular-nums;`,
    ],
    [
      "diagonal-fractions",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-fraction: diagonal-fractions;`,
    ],
    [
      "stacked-fractions",
      `font-variant-numeric: ${NUMERIC}; --tw-numeric-fraction: stacked-fractions;`,
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["nums", "monospace-nums"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
