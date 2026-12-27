import { describe, expect, it } from "vitest";

import { declarations } from "../declarations";

const FILTER =
  "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)";
const BACKDROP_FILTER =
  "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)";

describe("filter", () => {
  it.each([
    ["blur", `--tw-blur: blur(8px); filter: ${FILTER};`],
    ["blur-md", `--tw-blur: blur(var(--blur-md)); filter: ${FILTER};`],
    ["blur-[2px]", `--tw-blur: blur(2px); filter: ${FILTER};`],
    ["blur-none", `--tw-blur: initial; filter: ${FILTER};`],
    ["brightness-50", `--tw-brightness: brightness(50%); filter: ${FILTER};`],
    ["contrast-50", `--tw-contrast: contrast(50%); filter: ${FILTER};`],
    ["grayscale", `--tw-grayscale: grayscale(100%); filter: ${FILTER};`],
    ["grayscale-50", `--tw-grayscale: grayscale(50%); filter: ${FILTER};`],
    ["hue-rotate-15", `--tw-hue-rotate: hue-rotate(15deg); filter: ${FILTER};`],
    [
      "-hue-rotate-15",
      `--tw-hue-rotate: hue-rotate(calc(15deg * -1)); filter: ${FILTER};`,
    ],
    ["invert", `--tw-invert: invert(100%); filter: ${FILTER};`],
    ["invert-20", `--tw-invert: invert(20%); filter: ${FILTER};`],
    ["saturate-50", `--tw-saturate: saturate(50%); filter: ${FILTER};`],
    ["sepia", `--tw-sepia: sepia(100%); filter: ${FILTER};`],
    ["sepia-[.25]", `--tw-sepia: sepia(.25); filter: ${FILTER};`],
    ["filter-none", "filter: none;"],
    ["filter-[blur(1px)]", "filter: blur(1px);"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "blur-nope",
    "brightness",
    "brightness-nope",
    "contrast-nope",
    "filter-nope",
    "grayscale-nope",
    "hue-rotate-nope",
    "hue-rotate--5",
    "invert-nope",
    "saturate-nope",
    "sepia-nope",
    "-blur-md",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("backdrop filter", () => {
  it.each([
    [
      "backdrop-blur",
      `--tw-backdrop-blur: blur(8px); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-blur-md",
      `--tw-backdrop-blur: blur(var(--blur-md)); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-blur-[2px]",
      `--tw-backdrop-blur: blur(2px); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-blur-none",
      `--tw-backdrop-blur: initial; backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-brightness-50",
      `--tw-backdrop-brightness: brightness(50%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-contrast-50",
      `--tw-backdrop-contrast: contrast(50%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-grayscale",
      `--tw-backdrop-grayscale: grayscale(100%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-grayscale-50",
      `--tw-backdrop-grayscale: grayscale(50%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-hue-rotate-15",
      `--tw-backdrop-hue-rotate: hue-rotate(15deg); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "-backdrop-hue-rotate-15",
      `--tw-backdrop-hue-rotate: hue-rotate(calc(15deg * -1)); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-invert",
      `--tw-backdrop-invert: invert(100%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-invert-20",
      `--tw-backdrop-invert: invert(20%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-saturate-50",
      `--tw-backdrop-saturate: saturate(50%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-sepia",
      `--tw-backdrop-sepia: sepia(100%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-sepia-[.25]",
      `--tw-backdrop-sepia: sepia(.25); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    [
      "backdrop-opacity-50",
      `--tw-backdrop-opacity: opacity(50%); backdrop-filter: ${BACKDROP_FILTER};`,
    ],
    ["backdrop-filter-none", "backdrop-filter: none;"],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each([
    "backdrop-nope",
    "backdrop-blur-nope",
    "backdrop-brightness-nope",
    "backdrop-contrast-nope",
    "backdrop-filter-nope",
    "backdrop-grayscale-nope",
    "backdrop-hue-rotate-nope",
    "backdrop-invert-nope",
    "backdrop-opacity-nope",
    "backdrop-saturate-nope",
    "backdrop-sepia-nope",
  ])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});

describe("drop shadow", () => {
  it.each([
    [
      "drop-shadow",
      `--tw-drop-shadow: drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06)); --tw-drop-shadow-size: drop-shadow(0 1px 2px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.1))) drop-shadow(0 1px 1px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.06))); filter: ${FILTER};`,
    ],
    [
      "drop-shadow-md",
      `--tw-drop-shadow: drop-shadow(var(--drop-shadow-md)); --tw-drop-shadow-size: drop-shadow(0 3px 3px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.12))); filter: ${FILTER};`,
    ],
    [
      "drop-shadow-md/50",
      `--tw-drop-shadow: var(--tw-drop-shadow-size); --tw-drop-shadow-size: drop-shadow(0 3px 3px var(--tw-drop-shadow-color, oklab(from rgb(0 0 0 / 0.12) l a b / 50%))); filter: ${FILTER};`,
    ],
    [
      "drop-shadow-[0_1px_rgb(var(--c))]/50",
      `--tw-drop-shadow: var(--tw-drop-shadow-size); --tw-drop-shadow-size: drop-shadow(0 1px var(--tw-drop-shadow-color, oklab(from rgb(var(--c)) l a b / 50%))); filter: ${FILTER};`,
    ],
    ["drop-shadow-none", `--tw-drop-shadow: ; filter: ${FILTER};`],
    [
      "drop-shadow-red-500",
      "--tw-drop-shadow-color: var(--color-red-500); --tw-drop-shadow: var(--tw-drop-shadow-size);",
    ],
  ])("%s", (cls, css) => {
    expect(declarations(cls)).toBe(css);
  });

  it.each(["drop-shadow-nope", "-drop-shadow-md"])("ignores %s", (cls) => {
    expect(declarations(cls)).toBe("");
  });
});
