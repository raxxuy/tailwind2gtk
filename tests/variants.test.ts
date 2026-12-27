import { describe, expect, it } from "vitest";

import { declarations } from "./declarations";

describe("variants", () => {
  it.each([
    ["hover:p-px", "&:hover { padding: 1px; }"],
    ["focus-visible:p-px", "&:focus-visible { padding: 1px; }"],
    ["first:p-px", "&:first-child { padding: 1px; }"],
    ["last:p-px", "&:last-child { padding: 1px; }"],
    ["odd:p-px", "&:nth-child(odd) { padding: 1px; }"],
    ["nth-[2n]:p-px", "&:nth-child(2n) { padding: 1px; }"],
    ["nth-last-[2n+1]:p-px", "&:nth-last-child(2n+1) { padding: 1px; }"],
    ["not-first:p-px", "&:not(:first-child) { padding: 1px; }"],
    ["not-nth-[2n]:p-px", "&:not(:nth-child(2n)) { padding: 1px; }"],
    ["dark:p-px", "@media (prefers-color-scheme: dark) { padding: 1px; }"],
    ["contrast-more:p-px", "@media (prefers-contrast: more) { padding: 1px; }"],
    [
      "motion-reduce:p-px",
      "@media (prefers-reduced-motion: reduce) { padding: 1px; }",
    ],
    ["*:p-px", "& > * { padding: 1px; }"],
    ["**:p-px", "& * { padding: 1px; }"],
    ["[&_label]:p-px", "& label { padding: 1px; }"],
    [
      "dark:[&:nth-child(2n)]:hover:p-px",
      "@media (prefers-color-scheme: dark) { &:nth-child(2n) { &:hover { padding: 1px; } } }",
    ],
    [
      "hover:divide-red-500",
      "&:hover { & > :not(:last-child) { border-color: var(--color-red-500); } }",
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["nope:p-px", "not-nope:p-px", "hover:nope", "[&:hover:p-px"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});
