import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

describe("border width", () => {
  it.each([
    ["border", "border-width: 1px; border-style: var(--tw-border-style);"],
    ["border-2", "border-width: 2px; border-style: var(--tw-border-style);"],
    ["border-0", "border-width: 0px; border-style: var(--tw-border-style);"],
    [
      "border-[0.33rem]",
      "border-width: 0.33rem; border-style: var(--tw-border-style);",
    ],
    [
      "border-(length:--w)",
      "border-width: var(--w); border-style: var(--tw-border-style);",
    ],
    [
      "border-x",
      "border-left-width: 1px; border-right-width: 1px; border-left-style: var(--tw-border-style); border-right-style: var(--tw-border-style);",
    ],
    [
      "border-y-2",
      "border-top-width: 2px; border-bottom-width: 2px; border-top-style: var(--tw-border-style); border-bottom-style: var(--tw-border-style);",
    ],
    [
      "border-t",
      "border-top-width: 1px; border-top-style: var(--tw-border-style);",
    ],
    [
      "border-r-2",
      "border-right-width: 2px; border-right-style: var(--tw-border-style);",
    ],
    [
      "border-b-2",
      "border-bottom-width: 2px; border-bottom-style: var(--tw-border-style);",
    ],
    [
      "border-l-2",
      "border-left-width: 2px; border-left-style: var(--tw-border-style);",
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "border-",
    "border-24p",
    "border-br-2",
    "-border-2",
    "border--2",
    "border-1/2",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("border color", () => {
  it.each([
    ["border-red-500", "border-color: var(--color-red-500);"],
    [
      "border-red-500/50",
      "border-color: oklch(from var(--color-red-500) l c h / 50%);",
    ],
    ["border-transparent", "border-color: transparent;"],
    ["border-current", "border-color: currentColor;"],
    ["border-(--c)", "border-color: var(--c);"],
    ["border-[#fff]", "border-color: #fff;"],
    [
      "border-x-red-500",
      "border-left-color: var(--color-red-500); border-right-color: var(--color-red-500);",
    ],
    [
      "border-y-red-500",
      "border-top-color: var(--color-red-500); border-bottom-color: var(--color-red-500);",
    ],
    ["border-t-red-500", "border-top-color: var(--color-red-500);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["border-nope", "border-red-500/", "border-z-red-500"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("border style", () => {
  it.each([
    ["border-solid", "--tw-border-style: solid; border-style: solid;"],
    ["border-dashed", "--tw-border-style: dashed; border-style: dashed;"],
    ["border-none", "--tw-border-style: none; border-style: none;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["border-wavy", "border-solid-2"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("border radius", () => {
  it.each([
    ["rounded", "border-radius: 0.25rem;"],
    ["rounded-none", "border-radius: 0;"],
    ["rounded-full", "border-radius: 9999px;"],
    ["rounded-md", "border-radius: var(--radius-md);"],
    ["rounded-[3px]", "border-radius: 3px;"],
    ["rounded-(--r)", "border-radius: var(--r);"],
    [
      "rounded-t",
      "border-top-left-radius: 0.25rem; border-top-right-radius: 0.25rem;",
    ],
    [
      "rounded-r-lg",
      "border-top-right-radius: var(--radius-lg); border-bottom-right-radius: var(--radius-lg);",
    ],
    [
      "rounded-b-lg",
      "border-bottom-right-radius: var(--radius-lg); border-bottom-left-radius: var(--radius-lg);",
    ],
    [
      "rounded-l-lg",
      "border-top-left-radius: var(--radius-lg); border-bottom-left-radius: var(--radius-lg);",
    ],
    ["rounded-tl-lg", "border-top-left-radius: var(--radius-lg);"],
    ["rounded-tr-lg", "border-top-right-radius: var(--radius-lg);"],
    ["rounded-br-lg", "border-bottom-right-radius: var(--radius-lg);"],
    ["rounded-bl-lg", "border-bottom-left-radius: var(--radius-lg);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["rounded-", "rounded-nope", "rounded-4", "-rounded-md"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("divide", () => {
  it.each([
    [
      "divide-x",
      "& > :not(:last-child) { --tw-divide-x-reverse: 0; border-left-style: var(--tw-border-style); border-right-style: var(--tw-border-style); border-left-width: calc(1px * var(--tw-divide-x-reverse)); border-right-width: calc(1px * calc(1 - var(--tw-divide-x-reverse))); }",
    ],
    [
      "divide-y-2",
      "& > :not(:last-child) { --tw-divide-y-reverse: 0; border-top-style: var(--tw-border-style); border-bottom-style: var(--tw-border-style); border-top-width: calc(2px * var(--tw-divide-y-reverse)); border-bottom-width: calc(2px * calc(1 - var(--tw-divide-y-reverse))); }",
    ],
    ["divide-x-reverse", "& > :not(:last-child) { --tw-divide-x-reverse: 1; }"],
    [
      "divide-red-500",
      "& > :not(:last-child) { border-color: var(--color-red-500); }",
    ],
    [
      "divide-dashed",
      "& > :not(:last-child) { --tw-border-style: dashed; border-style: dashed; }",
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "divide",
    "divide-nope",
    "divide-z",
    "divide-x-nope",
    "divide-y-red-200",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("outline", () => {
  it.each([
    ["outline", "outline-style: var(--tw-outline-style); outline-width: 1px;"],
    [
      "outline-2",
      "outline-style: var(--tw-outline-style); outline-width: 2px;",
    ],
    [
      "outline-(length:--w)",
      "outline-style: var(--tw-outline-style); outline-width: var(--w);",
    ],
    ["outline-dashed", "--tw-outline-style: dashed; outline-style: dashed;"],
    ["outline-none", "--tw-outline-style: none; outline-style: none;"],
    ["outline-hidden", "--tw-outline-style: none; outline-style: none;"],
    ["outline-red-500", "outline-color: var(--color-red-500);"],
    ["outline-offset-2", "outline-offset: 2px;"],
    ["-outline-offset-2", "outline-offset: calc(2px * -1);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "outline-",
    "outline-nope",
    "outline-offset",
    "outline-offset-",
    "-outline-2",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
