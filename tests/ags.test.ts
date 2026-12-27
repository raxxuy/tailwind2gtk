import { beforeEach, describe, expect, it, vi } from "vitest";

import { agsPlugin } from "../src/plugins/ags";
import type Gtk from "gi://Gtk?version=4.0";

const files = vi.hoisted(() => new Map<string, string>());

vi.mock("gi://Gio", () => ({
  default: {
    File: {
      new_for_path: (path: string) => ({
        load_contents: () => {
          const content = files.get(path);
          if (content === undefined) throw new Error("not found");
          return [true, new TextEncoder().encode(content)];
        },
        replace_contents_async: (
          bytes: Uint8Array,
          _etag: null,
          _backup: boolean,
          _flags: number,
          _cancellable: null,
          done: (file: null, result: null) => void,
        ) => {
          files.set(path, new TextDecoder().decode(bytes));
          queueMicrotask(() => done(null, null));
        },
        replace_contents_finish: () => {},
      }),
    },
    FileCreateFlags: { REPLACE_DESTINATION: 2 },
  },
}));

class FakeWidget {
  children: FakeWidget[];
  classes: string[];
  handlers = new Map<number, () => void>();
  parent: FakeWidget | null = null;

  constructor(classes: string[], ...children: FakeWidget[]) {
    this.classes = classes;
    this.children = [];
    for (const child of children) this.append(child);
  }

  append(child: FakeWidget) {
    child.parent = this;
    this.children.push(child);
  }

  connect(_signal: string, handler: () => void) {
    const id = this.handlers.size + 1;
    this.handlers.set(id, handler);
    return id;
  }

  disconnect(id: number) {
    this.handlers.delete(id);
  }

  get_css_classes() {
    return this.classes;
  }

  get_first_child() {
    return this.children[0] ?? null;
  }

  get_next_sibling() {
    const siblings = this.parent?.children ?? [];
    return siblings[siblings.indexOf(this) + 1] ?? null;
  }

  setClasses(classes: string[]) {
    this.classes = classes;
    for (const handler of this.handlers.values()) handler();
  }
}

const gtk = (widget: FakeWidget) => widget as unknown as Gtk.Widget;

const paths = { cssPath: "ags.css", jsonPath: "ags.json" };
const css = () => files.get(paths.cssPath) ?? "";

beforeEach(() => files.clear());

describe("agsPlugin", () => {
  it("compiles the classes of a whole widget tree", async () => {
    const root = new FakeWidget(
      ["m-1"],
      new FakeWidget(["m-2"], new FakeWidget(["m-3"])),
      new FakeWidget(["m-4"]),
    );
    agsPlugin(paths).scan?.(gtk(root));

    await vi.waitFor(() => {
      for (const cls of ["m-1", "m-2", "m-3", "m-4"]) {
        expect(css()).toContain(`.${cls} {`);
      }
    });
  });

  it("compiles classes set later, including on new children", async () => {
    const child = new FakeWidget(["m-1"]);
    const root = new FakeWidget([], child);
    agsPlugin(paths).scan?.(gtk(root));

    child.append(new FakeWidget(["m-3"]));
    child.setClasses(["m-2"]);

    await vi.waitFor(() => {
      expect(css()).toContain(".m-2 {");
      expect(css()).toContain(".m-3 {");
    });
  });

  it("connects to each widget once", () => {
    const child = new FakeWidget([]);
    const root = new FakeWidget([], child);
    const plugin = agsPlugin(paths);
    plugin.scan?.(gtk(root));
    plugin.scan?.(gtk(root));

    expect(root.handlers.size).toBe(1);
    expect(child.handlers.size).toBe(1);
  });

  it.each(["unscan", "cleanupWidget"] as const)(
    "%s disconnects the tree, which can then be scanned again",
    (method) => {
      const child = new FakeWidget([]);
      const root = new FakeWidget([], child);
      const plugin = agsPlugin(paths);
      plugin.scan?.(gtk(root));

      plugin[method]?.(gtk(root));
      expect(root.handlers.size).toBe(0);
      expect(child.handlers.size).toBe(0);

      plugin[method]?.(gtk(root));
      plugin.scan?.(gtk(root));
      expect(child.handlers.size).toBe(1);
    },
  );
});
