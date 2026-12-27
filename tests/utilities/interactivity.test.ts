import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

describe("caret color", () => {
  it.each([
    ["caret-red-500", "caret-color: var(--color-red-500);"],
    [
      "caret-red-500/50",
      "caret-color: oklch(from var(--color-red-500) l c h / 50%);",
    ],
    ["caret-transparent", "caret-color: transparent;"],
    ["caret-current", "caret-color: currentColor;"],
    ["caret-(--c)", "caret-color: var(--c);"],
    ["caret-[#fff]", "caret-color: #fff;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["caret", "caret-", "caret-nope"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
