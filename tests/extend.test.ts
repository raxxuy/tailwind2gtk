import { describe, expect, it } from "vitest";

import { compile } from "../src/compiler/compile";
import { defaults } from "../src/config/defaults";
import { resolveConfig } from "../src/config/resolve";
import { generateApply } from "../src/theme/apply";
import { generateKeyframes } from "../src/theme/keyframes";
import { generateRoot } from "../src/theme/root";
import { generateVariables } from "../src/theme/variables";

const oneLine = (css: string) => css.replace(/\s+/g, " ").trim();
const variables = (css: string) => generateVariables(resolveConfig(css));
const apply = (css: string) => oneLine(generateApply(resolveConfig(css)));

describe("@theme variables", () => {
  it("adds and overrides tokens", () => {
    const result = variables(`
      @theme { --color-muted: var(--muted); --radius-md: 9px; }
      @theme { --font-display: "Roboto", sans-serif; }
    `);

    expect(result).toContain("--color-muted: var(--muted);");
    expect(result).toContain("--radius-md: 9px;");
    expect(result).not.toContain("--radius-md: 0.375rem;");
    expect(result).toContain('--font-display: "Roboto", sans-serif;');
  });

  it("makes new tokens usable as classes", () => {
    const config = resolveConfig("@theme { --color-muted: red; }");

    expect(oneLine(compile(["text-muted"], config)["text-muted"])).toBe(
      ".text-muted { color: var(--color-muted); }",
    );
    expect(compile(["text-muted"], defaults)).toEqual({});
  });

  it("overrides the spacing scale", () => {
    const result = variables("@theme { --spacing: 1rem; }");

    expect(result).toContain("--spacing: 1rem;");
    expect(result).not.toContain("--spacing: 0.25rem;");
  });

  describe("named spacing", () => {
    const config = resolveConfig(
      "@theme { --spacing-big: 40px; --spacing-4: 99px; --spacing-1_5: 7px; --spacing-px: 8px; --spacing-md: 9px; --spacing-tight: 5px; }",
    );

    it("is written next to the scale", () => {
      const result = generateVariables(config);

      expect(result).toContain("--spacing: 0.25rem;");
      expect(result).toContain("--spacing-big: 40px;");
    });

    it.each([
      ["p-big", "padding: var(--spacing-big);"],
      ["-m-big", "margin: calc(var(--spacing-big) * -1);"],
      ["min-h-big", "min-height: var(--spacing-big);"],
      ["min-w-big", "min-width: var(--spacing-big);"],
      ["leading-big", "line-height: var(--spacing-big);"],
      ["translate-x-big", "--tw-translate-x: translateX(var(--spacing-big));"],
      ["border-spacing-x-big", "--tw-border-spacing-x: var(--spacing-big);"],
      [
        "space-x-big",
        "margin-left: calc(var(--spacing-big) * var(--tw-space-x-reverse));",
      ],
      ["p-4", "padding: var(--spacing-4);"],
      ["p-1.5", "padding: var(--spacing-1_5);"],
      ["p-px", "padding: var(--spacing-px);"],
      ["p-2", "padding: calc(var(--spacing) * 2);"],
      ["min-w-md", "min-width: var(--spacing-md);"],
      ["min-w-lg", "min-width: var(--container-lg);"],
      ["leading-tight", "line-height: var(--leading-tight);"],
    ])("%s", (cls, css) => {
      expect(oneLine(compile([cls], config)[cls])).toContain(css);
    });

    it.each(["border-big", "blur-big", "opacity-big", "p-huge", "-p-big"])(
      "ignores %s",
      (cls) => {
        expect(compile([cls], config)).toEqual({});
      },
    );

    it("does not exist without the theme variable", () => {
      expect(compile(["p-big"], defaults)).toEqual({});
    });
  });

  it("keeps the default line height when a text size is overridden", () => {
    const result = variables("@theme { --text-sm: 2rem; }");

    expect(result).toContain("--text-sm: 2rem;");
    expect(result).toContain("--text-sm--line-height: calc(1.25 / 0.875);");
  });

  it("accepts a line height without or before its size", () => {
    const result = variables(`@theme {
      --text-lone--line-height: 2;
      --text-tiny--line-height: 1.5;
      --text-tiny: 2px;
    }`);

    expect(result).toContain("--text-lone--line-height: 2;");
    expect(result).toContain("--text-tiny--line-height: 1.5;");
    expect(result).toContain("--text-tiny: 2px;");
    expect(result.join()).not.toContain("undefined");
  });

  it("ignores variables outside @theme or in unknown namespaces", () => {
    const result = variables(
      ":root { --color-outside: red; } @theme { --unknown-thing: 1; }",
    ).join();

    expect(result).not.toContain("outside");
    expect(result).not.toContain("unknown");
  });

  it("does not change the shared defaults", () => {
    variables("@theme { --color-white: red; }");

    expect(defaults.color.white).toBe("oklch(100% 0 0)");
  });
});

describe("root", () => {
  it("resets --tw-* on every widget, not on :root", () => {
    const [root, resets] = generateRoot(defaults).split("\n* {\n");

    expect(root).toContain("--blur-md: 12px;");
    expect(root).not.toContain("--tw-");
    expect(resets).toContain("--tw-blur: initial;");
  });
});

describe("@keyframes", () => {
  it("adds custom keyframes next to the defaults", () => {
    const css = oneLine(
      generateKeyframes(
        resolveConfig(`@theme {
          @keyframes pop {
            0% { opacity: 0; transform: scale(0.5); }
            100% { opacity: 1; }
          }
        }`),
      ),
    );

    expect(css).toContain(
      "@keyframes pop { 0% { opacity: 0; transform: scale(0.5); } 100% { opacity: 1; } }",
    );
    expect(css).toContain("@keyframes spin {");
  });
});

describe("@apply", () => {
  it.each([
    [
      "several classes",
      ".a { @apply m-1 p-2; }",
      ".a { margin: calc(var(--spacing) * 1); padding: calc(var(--spacing) * 2); }",
    ],
    [
      "variants",
      ".a { @apply hover:p-px; }",
      ".a { &:hover { padding: 1px; } }",
    ],
    [
      "nested selectors",
      ".a { @apply m-px; &:hover { @apply p-px; } > label { @apply mt-px; } :checked { @apply mb-px; } box { @apply ml-px; } }",
      ".a { margin: 1px; &:hover { padding: 1px; } & > label { margin-top: 1px; } &:checked { margin-bottom: 1px; } box { margin-left: 1px; } }",
    ],
    [
      "a repeated selector",
      ".a { @apply m-px; } .a { @apply p-px; }",
      ".a { margin: 1px; padding: 1px; }",
    ],
    [
      "an element selector",
      "button { @apply m-px; }",
      "button { margin: 1px; }",
    ],
    [
      "a selector list",
      ".a, .b:hover { @apply m-px; }",
      ".a, .b:hover { margin: 1px; }",
    ],
    [
      "comments and imports",
      '@import "tailwindcss"; /* } .x { */ .a { /* { */ @apply m-px; }',
      ".a { margin: 1px; }",
    ],
    ["unknown classes", ".a { @apply m-px nope; }", ".a { margin: 1px; }"],
    [
      "@theme and @media blocks",
      "@theme { @keyframes k { 0% { opacity: 0; } } } @media print { .b { @apply m-px; } } .a { @apply m-px; }",
      ".a { margin: 1px; }",
    ],
  ])("handles %s", (_, css, expected) => {
    expect(apply(css)).toBe(expected);
  });

  it("uses tokens defined in the same file", () => {
    const css = apply(`
      @theme { --color-muted: var(--muted); --color-foreground: var(--foreground); }
      .picker-button {
        @apply text-muted hover:bg-foreground/10 disabled:opacity-40;
      }
    `);

    expect(css).toBe(
      ".picker-button { color: var(--color-muted); &:hover { background-color: oklch(from var(--color-foreground) l c h / 10%); } &:disabled { opacity: 40%; } }",
    );
  });
});
