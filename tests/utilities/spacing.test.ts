import { describe, expect, it } from "vitest";

import { defaults } from "../../src/config/defaults";
import { generateRoot } from "../../src/theme/root";
import { declarations } from "../declarations";

describe("padding", () => {
  it.each([
    ["p-4", "padding: calc(var(--spacing) * 4);"],
    ["p-0", "padding: calc(var(--spacing) * 0);"],
    ["p-1.5", "padding: calc(var(--spacing) * 1.5);"],
    ["p-px", "padding: 1px;"],
    ["p-[5px]", "padding: 5px;"],
    ["p-[5px_10px]", "padding: 5px 10px;"],
    ["p-(--gap)", "padding: var(--gap);"],
    [
      "px-2",
      "padding-left: calc(var(--spacing) * 2); padding-right: calc(var(--spacing) * 2);",
    ],
    [
      "py-2",
      "padding-top: calc(var(--spacing) * 2); padding-bottom: calc(var(--spacing) * 2);",
    ],
    ["pt-2", "padding-top: calc(var(--spacing) * 2);"],
    ["pr-2", "padding-right: calc(var(--spacing) * 2);"],
    ["pb-2", "padding-bottom: calc(var(--spacing) * 2);"],
    ["pl-2", "padding-left: calc(var(--spacing) * 2);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "p",
    "p-",
    "p-nope",
    "p-1/2",
    "p-0x10",
    "p-[5px",
    "-p-4",
    "p--4",
    "pz-4",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("margin", () => {
  it.each([
    ["m-3", "margin: calc(var(--spacing) * 3);"],
    ["m-px", "margin: 1px;"],
    ["m-[5px]", "margin: 5px;"],
    ["m-(--gap)", "margin: var(--gap);"],
    [
      "mx-2",
      "margin-left: calc(var(--spacing) * 2); margin-right: calc(var(--spacing) * 2);",
    ],
    [
      "my-2",
      "margin-top: calc(var(--spacing) * 2); margin-bottom: calc(var(--spacing) * 2);",
    ],
    ["mt-2", "margin-top: calc(var(--spacing) * 2);"],
    ["mr-2", "margin-right: calc(var(--spacing) * 2);"],
    ["mb-2", "margin-bottom: calc(var(--spacing) * 2);"],
    ["ml-2", "margin-left: calc(var(--spacing) * 2);"],
    ["-m-3", "margin: calc(var(--spacing) * -3);"],
    ["-mt-px", "margin-top: -1px;"],
    ["-m-[5px]", "margin: calc(5px * -1);"],
    ["-m-(--gap)", "margin: calc(var(--gap) * -1);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["m", "m-", "m-nope", "m-1/2", "m-Infinity", "m--3", "--m-3"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("space", () => {
  it.each([
    [
      "space-x-2",
      "& > :not(:last-child) { --tw-space-x-reverse: 0; margin-left: calc(calc(var(--spacing) * 2) * var(--tw-space-x-reverse)); margin-right: calc(calc(var(--spacing) * 2) * calc(1 - var(--tw-space-x-reverse))); }",
    ],
    [
      "-space-y-px",
      "& > :not(:last-child) { --tw-space-y-reverse: 0; margin-top: calc(-1px * var(--tw-space-y-reverse)); margin-bottom: calc(-1px * calc(1 - var(--tw-space-y-reverse))); }",
    ],
    ["space-x-reverse", "& > :not(:last-child) { --tw-space-x-reverse: 1; }"],
    ["space-y-reverse", "& > :not(:last-child) { --tw-space-y-reverse: 1; }"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "space-2",
    "space-x",
    "space-x-",
    "space-z-2",
    "space-x--2",
    "-space-x-reverse",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("border-spacing", () => {
  const both = (value: string) =>
    `--tw-border-spacing-x: ${value}; --tw-border-spacing-y: ${value}; border-spacing: var(--tw-border-spacing-x) var(--tw-border-spacing-y);`;

  it.each([
    ["border-spacing-2", both("calc(var(--spacing) * 2)")],
    ["border-spacing-px", both("1px")],
    ["border-spacing-[3px]", both("3px")],
    ["border-spacing-(--gap)", both("var(--gap)")],
    [
      "border-spacing-x-2",
      "--tw-border-spacing-x: calc(var(--spacing) * 2); border-spacing: var(--tw-border-spacing-x) var(--tw-border-spacing-y);",
    ],
    [
      "border-spacing-y-px",
      "--tw-border-spacing-y: 1px; border-spacing: var(--tw-border-spacing-x) var(--tw-border-spacing-y);",
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it("defaults the other axis to 0", () => {
    const root = generateRoot(defaults);

    expect(root).toContain("--tw-border-spacing-x: 0;");
    expect(root).toContain("--tw-border-spacing-y: 0;");
  });

  it.each([
    "border-spacing",
    "border-spacing-",
    "border-spacing-x",
    "border-spacing-nope",
    "border-spacing-z-2",
    "-border-spacing-2",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
