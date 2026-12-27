import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

describe("min size", () => {
  it.each([
    ["min-h-4", "min-height: calc(var(--spacing) * 4);"],
    ["min-h-px", "min-height: 1px;"],
    ["min-h-[5px]", "min-height: 5px;"],
    ["min-w-4", "min-width: calc(var(--spacing) * 4);"],
    ["min-w-md", "min-width: var(--container-md);"],
    ["min-w-(--w)", "min-width: var(--w);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "min-h",
    "min-h-",
    "min-h-nope",
    "min-h--4",
    "min-w-nope",
    "-min-w-4",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
