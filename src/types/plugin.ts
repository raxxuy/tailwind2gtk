import type { CacheOptions } from "./config";
import type GObject from "gi://GObject?version=2.0";
import type Gtk from "gi://Gtk?version=4.0";

export interface Plugin {
  cleanupWidget?: (widget: GObject.Object) => void;
  name: string;
  options?: Omit<CacheOptions, "readFile" | "writeFile">;
  readFile: (path: string) => string | null;
  run: (classes: string[]) => Promise<void>;
  scan?: (root: Gtk.Widget) => void;
  unscan?: (root: Gtk.Widget) => void;
  writeFile: (path: string, content: string) => Promise<void>;
}
