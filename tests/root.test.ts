import { expect, it } from "vitest";

import { defaults } from "../src/config/defaults";
import { generateRoot } from "../src/theme/root";

it("should reset --tw-* on every widget, not on :root", () => {
  const [root, resets] = generateRoot(defaults).split("\n* {\n");

  expect(root).toContain("--blur-md: 12px;");
  expect(root).not.toContain("--tw-");
  expect(resets).toContain("--tw-blur: initial;");
});
