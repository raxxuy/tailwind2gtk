import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

const TIMING =
  "transition-timing-function: var(--tw-ease, var(--default-transition-timing-function)); transition-duration: var(--tw-duration, var(--default-transition-duration));";

describe("transition property", () => {
  it.each([
    [
      "transition",
      `transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to, opacity, box-shadow, transform, translate, scale, rotate, filter, -webkit-backdrop-filter, backdrop-filter, display, content-visibility, overlay, pointer-events; ${TIMING}`,
    ],
    [
      "transition-colors",
      `transition-property: color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to; ${TIMING}`,
    ],
    ["transition-all", `transition-property: all; ${TIMING}`],
    ["transition-opacity", `transition-property: opacity; ${TIMING}`],
    ["transition-shadow", `transition-property: box-shadow; ${TIMING}`],
    [
      "transition-transform",
      `transition-property: transform, translate, scale, rotate; ${TIMING}`,
    ],
    ["transition-[height]", `transition-property: height; ${TIMING}`],
    ["transition-none", "transition-property: none;"],
    ["transition-normal", "transition-behavior: normal;"],
    ["transition-discrete", "transition-behavior: allow-discrete;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["transition-", "transition-nope"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("timing", () => {
  it.each([
    ["duration-200", "--tw-duration: 200ms; transition-duration: 200ms;"],
    ["duration-[2s]", "--tw-duration: 2s; transition-duration: 2s;"],
    ["duration-initial", "--tw-duration: initial;"],
    ["delay-100", "transition-delay: 100ms;"],
    ["delay-(--d)", "transition-delay: var(--d);"],
    [
      "ease-in",
      "--tw-ease: var(--ease-in); transition-timing-function: var(--ease-in);",
    ],
    ["ease-linear", "--tw-ease: linear; transition-timing-function: linear;"],
    ["ease-initial", "--tw-ease: initial;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "duration",
    "duration-nope",
    "duration--5",
    "delay-",
    "delay--5",
    "ease-nope",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("animation", () => {
  it.each([
    ["animate-spin", "animation: var(--animate-spin);"],
    ["animate-none", "animation: none;"],
    ["animate-[spin_1s]", "animation: spin 1s;"],
    ["animate-(--a)", "animation: var(--a);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["animate", "animate-nope"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
