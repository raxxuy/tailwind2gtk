import { describe, expect, it } from "vitest";

import { compileClass } from "../../../src/compiler/compile";
import { defaults } from "../../../src/config/defaults";

const BACKDROP_FILTER =
  "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)";

// Goes through compileClass to also cover the parser and resolver order.
describe("generate backdrop utilities", () => {
  it.each([
    ...Object.keys(defaults.blur).map((size) => [
      `backdrop-blur-${size}`,
      `blur(var(--blur-${size}))`,
    ]),
    ["backdrop-blur", "blur(8px)"],
    ["backdrop-blur-[20px]", "blur(20px)"],
    ["backdrop-blur-(--x)", "blur(var(--x))"],
    ["backdrop-blur-none", "initial"],
  ])("should generate %s", (utility, value) => {
    expect(compileClass(utility, defaults)?.properties).toEqual({
      "--tw-backdrop-blur": value,
      "backdrop-filter": BACKDROP_FILTER,
    });
  });

  it.each([
    ["backdrop-brightness-50", "brightness", "brightness(50%)"],
    ["backdrop-contrast-[1.5]", "contrast", "contrast(1.5)"],
    ["backdrop-grayscale", "grayscale", "grayscale(100%)"],
    ["backdrop-hue-rotate-15", "hue-rotate", "hue-rotate(15deg)"],
    ["-backdrop-hue-rotate-15", "hue-rotate", "hue-rotate(calc(15deg * -1))"],
    ["backdrop-invert", "invert", "invert(100%)"],
    ["backdrop-opacity-50", "opacity", "opacity(50%)"],
    ["backdrop-saturate-(--x)", "saturate", "saturate(var(--x))"],
    ["backdrop-sepia", "sepia", "sepia(100%)"],
  ])("should generate %s", (utility, name, value) => {
    expect(compileClass(utility, defaults)?.properties).toEqual({
      [`--tw-backdrop-${name}`]: value,
      "backdrop-filter": BACKDROP_FILTER,
    });
  });

  it.each([
    ["backdrop-filter-none", "none"],
    ["backdrop-filter-[blur(20px)]", "blur(20px)"],
  ])("should generate %s", (utility, value) => {
    expect(compileClass(utility, defaults)?.properties).toEqual({
      "backdrop-filter": value,
    });
  });

  it("should not clash with the backdrop: variant", () => {
    expect(compileClass("backdrop:blur-md", defaults)).toMatchObject({
      properties: {},
      children: [
        {
          selector: "&:backdrop",
          children: [{ properties: { "--tw-blur": "blur(var(--blur-md))" } }],
        },
      ],
    });
  });
});
