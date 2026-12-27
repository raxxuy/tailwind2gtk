import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

describe("background color", () => {
  it.each([
    ["bg-red-500", "background-color: var(--color-red-500);"],
    [
      "bg-red-500/50",
      "background-color: oklch(from var(--color-red-500) l c h / 50%);",
    ],
    ["bg-transparent", "background-color: transparent;"],
    ["bg-current", "background-color: currentColor;"],
    ["bg-(--c)", "background-color: var(--c);"],
    ["bg-[#fff]", "background-color: #fff;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["bg-", "bg-nope", "bg-red", "bg-red-500/x", "bg-[5px]"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("background clip and origin", () => {
  it.each([
    ["bg-clip-border", "background-clip: border-box;"],
    ["bg-clip-padding", "background-clip: padding-box;"],
    ["bg-clip-content", "background-clip: content-box;"],
    ["bg-origin-border", "background-origin: border-box;"],
    ["bg-origin-padding", "background-origin: padding-box;"],
    ["bg-origin-content", "background-origin: content-box;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["bg-clip", "bg-clip-nope", "bg-origin-nope"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("background position", () => {
  it.each([
    ["bg-center", "background-position: center;"],
    ["bg-top", "background-position: top;"],
    ["bg-bottom-right", "background-position: bottom right;"],
    ["bg-position-[10px_20px]", "background-position: 10px 20px;"],
    ["bg-position-(--p)", "background-position: var(--p);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["bg-position-", "bg-position-nope", "bg-top-top"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("background repeat and size", () => {
  it.each([
    ["bg-repeat", "background-repeat: repeat;"],
    ["bg-no-repeat", "background-repeat: no-repeat;"],
    ["bg-repeat-x", "background-repeat: repeat-x;"],
    ["bg-repeat-y", "background-repeat: repeat-y;"],
    ["bg-repeat-round", "background-repeat: round;"],
    ["bg-repeat-space", "background-repeat: space;"],
    ["bg-auto", "background-size: auto;"],
    ["bg-cover", "background-size: cover;"],
    ["bg-contain", "background-size: contain;"],
    ["bg-size-[10px]", "background-size: 10px;"],
    ["bg-size-(--s)", "background-size: var(--s);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["bg-repeat-z", "bg-round", "bg-space", "bg-size-", "bg-size-nope"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});
