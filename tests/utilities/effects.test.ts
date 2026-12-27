import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

const SHADOW =
  "var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)";

describe("opacity and blending", () => {
  it.each([
    ["opacity-50", "opacity: 50%;"],
    ["opacity-[.3]", "opacity: .3;"],
    ["opacity-(--o)", "opacity: var(--o);"],
    ["bg-blend-multiply", "background-blend-mode: multiply;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["opacity", "opacity-", "opacity--5", "-opacity-5", "bg-blend-nope"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("box shadow", () => {
  it.each([
    [
      "shadow-md",
      `--tw-shadow: 0 4px 6px -1px var(--tw-shadow-color, rgb(0 0 0 / 0.1)), 0 2px 4px -2px var(--tw-shadow-color, rgb(0 0 0 / 0.1)); box-shadow: ${SHADOW};`,
    ],
    [
      "shadow-md/50",
      `--tw-shadow: 0 4px 6px -1px var(--tw-shadow-color, oklab(from rgb(0 0 0 / 0.1) l a b / 50%)), 0 2px 4px -2px var(--tw-shadow-color, oklab(from rgb(0 0 0 / 0.1) l a b / 50%)); box-shadow: ${SHADOW};`,
    ],
    ["shadow-none", `--tw-shadow: 0 0 #0000; box-shadow: ${SHADOW};`],
    ["shadow-(--s)", `--tw-shadow: var(--s); box-shadow: ${SHADOW};`],
    ["shadow-red-500", "--tw-shadow-color: var(--color-red-500);"],
    ["shadow-(color:--c)", "--tw-shadow-color: var(--c);"],
    [
      "inset-shadow-sm",
      `--tw-inset-shadow: inset 0 2px 4px var(--tw-inset-shadow-color, rgb(0 0 0 / 0.05)); box-shadow: ${SHADOW};`,
    ],
    [
      "inset-shadow-none",
      `--tw-inset-shadow: inset 0 0 #0000; box-shadow: ${SHADOW};`,
    ],
    ["inset-shadow-red-500", "--tw-inset-shadow-color: var(--color-red-500);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["shadow-", "shadow-nope", "inset-shadow-nope", "-shadow-md"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("ring", () => {
  it.each([
    [
      "ring",
      `--tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(1px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor); box-shadow: ${SHADOW};`,
    ],
    [
      "ring-2",
      `--tw-ring-shadow: var(--tw-ring-inset,) 0 0 0 calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor); box-shadow: ${SHADOW};`,
    ],
    ["ring-red-500", "--tw-ring-color: var(--color-red-500);"],
    [
      "ring-offset-2",
      "--tw-ring-offset-width: 2px; --tw-ring-offset-shadow: var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);",
    ],
    ["ring-offset-red-500", "--tw-ring-offset-color: var(--color-red-500);"],
    [
      "inset-ring",
      `--tw-inset-ring-shadow: inset 0 0 0 1px var(--tw-inset-ring-color, currentcolor); box-shadow: ${SHADOW};`,
    ],
    [
      "inset-ring-2",
      `--tw-inset-ring-shadow: inset 0 0 0 2px var(--tw-inset-ring-color, currentcolor); box-shadow: ${SHADOW};`,
    ],
    ["inset-ring-red-500", "--tw-inset-ring-color: var(--color-red-500);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "ring-",
    "ring-nope",
    "ring--2",
    "inset-ring-nope",
    "ring-offset-nope",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("text shadow", () => {
  it.each([
    [
      "text-shadow-2xs",
      "text-shadow: 0px 1px 0px var(--tw-text-shadow-color, rgb(0 0 0 / 0.15));",
    ],
    [
      "text-shadow-2xs/50",
      "text-shadow: 0px 1px 0px var(--tw-text-shadow-color, oklab(from rgb(0 0 0 / 0.15) l a b / 50%));",
    ],
    ["text-shadow-none", "text-shadow: none;"],
    ["text-shadow-red-500", "--tw-text-shadow-color: var(--color-red-500);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["text-shadow", "text-shadow-nope"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
