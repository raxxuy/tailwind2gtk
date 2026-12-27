import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

const TRANSFORM =
  "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)";

describe("rotate", () => {
  it.each([
    ["rotate-45", `--tw-rotate: rotate(45deg); transform: ${TRANSFORM};`],
    [
      "-rotate-45",
      `--tw-rotate: rotate(calc(45deg * -1)); transform: ${TRANSFORM};`,
    ],
    [
      "rotate-[0.5turn]",
      `--tw-rotate: rotate(0.5turn); transform: ${TRANSFORM};`,
    ],
    ["rotate-none", `--tw-rotate: initial; transform: ${TRANSFORM};`],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["rotate", "rotate-", "rotate-nope", "rotate--5"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("scale", () => {
  it.each([
    [
      "scale-50",
      `--tw-scale-x: scaleX(calc(50 / 100)); --tw-scale-y: scaleY(calc(50 / 100)); transform: ${TRANSFORM};`,
    ],
    [
      "scale-x-50",
      `--tw-scale-x: scaleX(calc(50 / 100)); transform: ${TRANSFORM};`,
    ],
    [
      "-scale-y-50",
      `--tw-scale-y: scaleY(calc(calc(50 / 100 * -1))); transform: ${TRANSFORM};`,
    ],
    [
      "scale-[1.5]",
      `--tw-scale-x: scaleX(calc(1.5)); --tw-scale-y: scaleY(calc(1.5)); transform: ${TRANSFORM};`,
    ],
    ["scale-none", `--tw-scale-x: ; --tw-scale-y: ; transform: ${TRANSFORM};`],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["scale", "scale-nope", "scale-z-50", "scale--5"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("skew", () => {
  it.each([
    [
      "skew-6",
      `--tw-skew-x: skewX(6deg); --tw-skew-y: skewY(6deg); transform: ${TRANSFORM};`,
    ],
    ["skew-x-6", `--tw-skew-x: skewX(6deg); transform: ${TRANSFORM};`],
    [
      "-skew-y-6",
      `--tw-skew-y: skewY(calc(6deg * -1)); transform: ${TRANSFORM};`,
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["skew", "skew-nope", "skew-x--6"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("translate", () => {
  it.each([
    [
      "translate-4",
      `--tw-translate-x: translateX(calc(var(--spacing) * 4)); --tw-translate-y: translateY(calc(var(--spacing) * 4)); transform: ${TRANSFORM};`,
    ],
    [
      "translate-x-4",
      `--tw-translate-x: translateX(calc(var(--spacing) * 4)); transform: ${TRANSFORM};`,
    ],
    [
      "-translate-y-px",
      `--tw-translate-y: translateY(-1px); transform: ${TRANSFORM};`,
    ],
    [
      "translate-none",
      `--tw-translate-x: ; --tw-translate-y: ; transform: ${TRANSFORM};`,
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["translate", "translate-nope", "translate-x--4"])(
    "ignores %s",
    (cls) => {
      expect(declarations(cls)).toBe("");
    },
  );
});

describe("transform and origin", () => {
  it.each([
    ["transform", `transform: ${TRANSFORM};`],
    ["transform-none", "transform: none;"],
    ["transform-[scale(2)]", "transform: scale(2);"],
    ["origin-center", "transform-origin: center;"],
    ["origin-top-left", "transform-origin: top left;"],
    ["origin-[10px]", "transform-origin: 10px;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["transform-nope", "origin", "origin-nope"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
