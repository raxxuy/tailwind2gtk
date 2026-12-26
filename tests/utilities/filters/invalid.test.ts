import { expect, it } from "vitest";

import { compileClass } from "../../../src/compiler/compile";
import { defaults } from "../../../src/config/defaults";

it.each([
  "blur-nope",
  "brightness-nope",
  "contrast-nope",
  "drop-shadow-nope",
  "filter-nope",
  "grayscale-nope",
  "hue-rotate-nope",
  "invert-nope",
  "saturate-nope",
  "sepia-nope",
  "backdrop-blur-nope",
  "backdrop-filter-nope",
  "backdrop-brightness-nope",
  "backdrop-contrast-nope",
  "backdrop-grayscale-nope",
  "backdrop-hue-rotate-nope",
  "backdrop-invert-nope",
  "backdrop-opacity-nope",
  "backdrop-saturate-nope",
  "backdrop-sepia-nope",
])("should not generate %s", (utility) => {
  expect(compileClass(utility, defaults)).toBeNull();
});
