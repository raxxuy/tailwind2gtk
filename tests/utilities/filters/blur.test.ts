import { describe, expect, it } from "vitest";

import { defaults } from "../../../src/config/defaults";
import { resolveBlur } from "../../../src/utilities/filters";

const FILTER =
  "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)";

describe("generate blur utilities", () => {
  it.each([
    ["blur", "blur(8px)"],
    ["blur-md", "blur(var(--blur-md))"],
    ["blur-[20px]", "blur(20px)"],
    ["blur-(--x)", "blur(var(--x))"],
    ["blur-none", "initial"],
  ])("should generate %s", (utility, value) => {
    expect(resolveBlur({ utility, config: defaults })).toEqual({
      properties: { "--tw-blur": value, filter: FILTER },
    });
  });
});
