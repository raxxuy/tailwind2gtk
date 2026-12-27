import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createPlugin } from "../src/plugins/base";
import { nodePlugin } from "../src/plugins/node";

const paths = { cssPath: "", extendPath: "", jsonPath: "" };
const dir = { path: "" };

const readCss = () => readFileSync(paths.cssPath, "utf-8");
const writeExtend = (css: string) => writeFileSync(paths.extendPath, css);

beforeEach(() => {
  dir.path = mkdtempSync(join(tmpdir(), "tailwind2gtk-"));
  paths.cssPath = join(dir.path, "utilities.css");
  paths.extendPath = join(dir.path, "extend.css");
  paths.jsonPath = join(dir.path, "utilities.json");
});

afterEach(() => rmSync(dir.path, { force: true, recursive: true }));

describe("writing", () => {
  it("writes compiled classes to both files", async () => {
    await nodePlugin(paths).run(["m-3", "nope"]);

    expect(readCss()).toContain(".m-3 {\n  margin: calc(var(--spacing) * 3);");
    expect(readCss()).not.toContain("nope");
    expect(JSON.parse(readFileSync(paths.jsonPath, "utf-8"))).toEqual({
      "m-3": ".m-3 {\n  margin: calc(var(--spacing) * 3);\n}",
      nope: "",
    });
  });

  it("keeps earlier classes when new ones arrive", async () => {
    const plugin = nodePlugin(paths);
    await plugin.run(["m-3"]);
    await plugin.run(["p-4"]);

    expect(readCss()).toContain(".m-3 {");
    expect(readCss()).toContain(".p-4 {");
  });

  it("includes classes that arrive during a write", async () => {
    const plugin = nodePlugin(paths);
    const firstRun = plugin.run(["m-3"]);
    await plugin.run(["p-4"]);
    await firstRun;

    expect(readCss()).toContain(".m-3 {");
    expect(readCss()).toContain(".p-4 {");
  });

  it("does not write again when nothing changed", async () => {
    const onCacheUpdate = vi.fn();
    const plugin = nodePlugin({ ...paths, onCacheUpdate });
    writeExtend("@theme { --color-muted: red; }");
    await plugin.run(["m-3"]);
    await plugin.run(["m-3"]);
    await plugin.run([]);

    expect(onCacheUpdate).toHaveBeenCalledTimes(1);
  });

  it("rebuilds from a corrupt cache file", async () => {
    writeFileSync(paths.jsonPath, '{"m-3": ');
    await nodePlugin(paths).run(["m-3"]);

    expect(readCss()).toContain(".m-3 {");
  });

  it.each(["readFile", "writeFile"] as const)(
    "keeps working after %s fails once",
    async (method) => {
      const files = new Map<string, string>();
      const io = {
        readFile: vi.fn((path: string) => files.get(path) ?? null),
        writeFile: vi.fn(async (path: string, content: string) => {
          files.set(path, content);
        }),
      };
      io[method].mockImplementationOnce(() => {
        throw new Error("disk");
      });
      const plugin = createPlugin({ name: "memory", options: paths, ...io });

      await expect(plugin.run(["m-3"])).rejects.toThrow("disk");
      await plugin.run(["m-3"]);

      expect(files.get(paths.cssPath)).toContain(".m-3 {");
    },
  );

  it("retries a class whose css could not be written", async () => {
    const files = new Map<string, string>();
    const failing = new Set<string>();
    const plugin = createPlugin({
      name: "memory",
      options: paths,
      readFile: (path) => files.get(path) ?? null,
      writeFile: async (path, content) => {
        if (failing.has(path)) throw new Error("disk");
        files.set(path, content);
      },
    });
    await plugin.run(["m-3"]);

    failing.add(paths.cssPath);
    await expect(plugin.run(["p-4"])).rejects.toThrow("disk");
    failing.clear();
    await plugin.run(["p-4"]);

    expect(files.get(paths.cssPath)).toContain(".p-4 {");
  });
});

describe("extend file edits", () => {
  it("updates variables, @apply rules and cached classes", async () => {
    const plugin = nodePlugin(paths);
    writeExtend("@theme { --color-muted: red; } .picker { @apply min-h-4; }");
    await plugin.run(["text-huge", "m-3"]);
    expect(readCss()).not.toContain(".text-huge {");

    writeExtend(
      "@theme { --color-muted: blue; --text-huge: 9rem; } .picker { @apply min-h-8; }",
    );
    await plugin.run(["m-3"]);

    expect(readCss()).toContain("--color-muted: blue;");
    expect(readCss()).toContain("min-height: calc(var(--spacing) * 8);");
    expect(readCss()).toContain(".text-huge {");
    expect(readCss()).toContain(".m-3 {");
  });

  it("are picked up by a run without classes", async () => {
    const plugin = nodePlugin(paths);
    writeExtend("@theme { --color-muted: red; }");
    await plugin.run(["m-3"]);
    writeExtend("@theme { --color-muted: blue; }");
    await plugin.run([]);

    expect(readCss()).toContain("--color-muted: blue;");
    expect(readCss()).toContain(".m-3 {");
  });

  it("are picked up when saved during a write", async () => {
    const plugin = nodePlugin(paths);
    writeExtend("@theme { --color-muted: red; }");
    const firstRun = plugin.run(["m-3"]);
    writeExtend("@theme { --color-muted: blue; }");
    await firstRun;

    expect(readCss()).toContain("--color-muted: blue;");
  });

  it("are picked up after a restart", async () => {
    writeFileSync(paths.jsonPath, '{"m-3": "outdated"}');
    writeFileSync(paths.cssPath, "outdated");
    writeExtend("@theme { --color-muted: blue; }");
    await nodePlugin(paths).run(["m-3"]);

    expect(readCss()).toContain("--color-muted: blue;");
    expect(readCss()).toContain(".m-3 {");
    expect(readCss()).not.toContain("outdated");
  });

  it("fall back to the defaults when the file is removed", async () => {
    const plugin = nodePlugin(paths);
    writeExtend("@theme { --color-muted: red; }");
    await plugin.run(["m-3"]);
    rmSync(paths.extendPath);
    await plugin.run([]);

    expect(readCss()).not.toContain("--color-muted");
    expect(readCss()).toContain(".m-3 {");
  });
});
