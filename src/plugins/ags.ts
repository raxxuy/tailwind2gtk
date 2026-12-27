import type { Plugin } from "../types/plugin";
import { createPlugin } from "./base";
import Gio from "gi://Gio";
import type GObject from "gi://GObject?version=2.0";
import type Gtk from "gi://Gtk?version=4.0";

const readFile = (path: string): string | null => {
  try {
    const file = Gio.File.new_for_path(path);
    const [, contents] = file.load_contents(null);
    return new TextDecoder().decode(contents);
  } catch {
    return null;
  }
};

const writeFile = (path: string, content: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const file = Gio.File.new_for_path(path);
    const bytes = new TextEncoder().encode(content);
    file.replace_contents_async(
      bytes,
      null,
      false,
      Gio.FileCreateFlags.REPLACE_DESTINATION,
      null,
      (_: Gio.File, result: Gio.AsyncResult) => {
        try {
          file.replace_contents_finish(result);
          resolve();
        } catch (e) {
          reject(e);
        }
      },
    );
  });

const withSiblings = (widget: Gtk.Widget | null): Gtk.Widget[] =>
  widget ? [widget, ...withSiblings(widget.get_next_sibling())] : [];

const getChildren = (widget: Gtk.Widget): Gtk.Widget[] =>
  withSiblings(widget.get_first_child());

export const agsPlugin = (options?: Plugin["options"]): Plugin => {
  const plugin = createPlugin({
    name: "ags",
    options,
    readFile,
    writeFile,
  });

  const handlers = new Map<Gtk.Widget, number>();

  const connectWidget = (widget: Gtk.Widget): void => {
    if (handlers.has(widget)) return;

    const handlerId = widget.connect("notify::css-classes", () => {
      plugin.run(scanWidget(widget));
    });

    handlers.set(widget, handlerId);
  };

  const disconnectWidget = (widget: Gtk.Widget): void => {
    const handlerId = handlers.get(widget);
    if (handlerId === undefined) return;

    widget.disconnect(handlerId);
    handlers.delete(widget);
  };

  const scanWidget = (widget: Gtk.Widget): string[] => {
    connectWidget(widget);

    return [
      ...(widget.get_css_classes() as string[]),
      ...getChildren(widget).flatMap((child) => scanWidget(child)),
    ];
  };

  const unscanWidget = (widget: Gtk.Widget): void => {
    disconnectWidget(widget);
    for (const child of getChildren(widget)) unscanWidget(child);
  };

  return {
    ...plugin,
    scan: (root: Gtk.Widget) => plugin.run(scanWidget(root)),
    unscan: unscanWidget,
    cleanupWidget: (widget: GObject.Object) =>
      unscanWidget(widget as Gtk.Widget),
  };
};
