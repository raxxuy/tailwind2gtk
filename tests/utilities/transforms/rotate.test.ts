import { describe, expect, it } from "vitest";

import { defaults } from "../../../src/config/defaults";
import { resolveRotate } from "../../../src/utilities/transforms";

describe("generate rotate utilities", () => {
  it.each([
    ["rotate-45", "rotate(45deg)"],
    ["-rotate-45", "rotate(calc(45deg * -1))"],
    ["rotate-[30deg]", "rotate(30deg)"],
    ["rotate-(--x)", "rotate(var(--x))"],
    ["rotate-none", "initial"],
  ])("should generate %s", (utility, value) => {
    expect(
      resolveRotate({ utility, config: defaults })?.properties["--tw-rotate"],
    ).toBe(value);
  });

  it("should not generate invalid values", () => {
    expect(
      resolveRotate({ utility: "rotate-nope", config: defaults }),
    ).toBeNull();
  });
});
