import { describe, expect, it } from "vitest";

import { compile } from "../src/compiler/compile";
import { defaults } from "../src/config/defaults";
import { resolveConfig } from "../src/config/resolve";
import { declarations } from "./declarations";

const selector = (cls: string) => compile([cls], defaults)[cls]?.split(" {")[0];

describe("odd classes", () => {
  it.each([
    "",
    " ",
    ":",
    "-",
    "[]",
    "[",
    "]p-4[",
    "p-[]",
    "p-()",
    "p-(--)",
    "hover:",
    ":p-4",
    "hover::p-4",
    "nope:p-4",
    "nth-[]:p-4",
    "p-4 ",
    "P-4",
    "p-4/50",
    "p-٤",
    "p-4😀",
    "text-sm/",
    "bg-red-500/",
    "bg-red-500/50/50",
    "a".repeat(5000),
    "[".repeat(5000),
  ])("ignores %j", (cls) => {
    expect(declarations(cls)).toBe("");
  });

  it.each(
    ["constructor", "toString", "valueOf", "__proto__"].flatMap((name) => [
      name,
      `${name}:p-4`,
      `not-${name}:p-4`,
      ...[
        "bg",
        "bg-clip",
        "bg-origin",
        "blur",
        "border",
        "drop-shadow",
        "ease",
        "font",
        "leading",
        "min-w",
        "origin",
        "rounded",
        "shadow",
        "text",
        "text-shadow",
        "transition",
      ].flatMap((prefix) => [`${prefix}-${name}`, `${prefix}-${name}/50`]),
    ]),
  )("does not mistake the built-in name in %s for a value", (cls) => {
    expect(declarations(cls)).toBe("");
  });

  it("still allows a theme token with a built-in name", () => {
    const config = resolveConfig("@theme { --color-constructor: red; }");

    expect(compile(["bg-constructor"], config)["bg-constructor"]).toContain(
      "background-color: var(--color-constructor);",
    );
  });

  it.each([
    "p-[1px;color:red]",
    "p-[1px}*{color:red]",
    "p-[}]",
    "p-[{a}]",
    "p-(--a;b)",
    "[&{}]:p-4",
  ])("does not let %s escape its declaration", (cls) => {
    expect(declarations(cls)).toBe("");
  });

  it.each([
    ["font-['Inter']", "font-family: 'Inter';"],
    ["[@media_print]:p-px", "@media print { padding: 1px; }"],
    ["[&>label]:p-px", "&>label { padding: 1px; }"],
    ["not-not-hover:p-px", "&:not(:not(:hover)) { padding: 1px; }"],
    ["hover:hover:p-px", "&:hover { &:hover { padding: 1px; } }"],
    ["p-(--a,1px)", "padding: var(--a,1px);"],
    ["p-[😀]", "padding: 😀;"],
  ])("compiles %s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    ["font-['Inter']", String.raw`.font-\[\'Inter\'\]`],
    ["[@media_print]:p-4", String.raw`.\[\@media_print\]\:p-4`],
    ["p-1.5", String.raw`.p-1\.5`],
    ["bg-red-500/50", String.raw`.bg-red-500\/50`],
    ['p-["=?|$^~<@]', String.raw`.p-\[\"\=\?\|\$\^\~\<\@\]`],
    ["p-[a\\_b]", String.raw`.p-\[a\\_b\]`],
    ["p-[é😀]", String.raw`.p-\[é😀\]`],
  ])("escapes the selector of %s", (cls, expected) => {
    expect(selector(cls)).toBe(expected);
  });
});
