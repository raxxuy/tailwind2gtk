import GObject from "gi://GObject?version=2.0";
import Gtk from "gi://Gtk?version=4.0";
interface ApplyRule {
  children: Record<string, ApplyRule>;
  classes: string[];
}
interface KeyframeDeclaration {
  property: string;
  value: string;
}
interface KeyframeStep {
  declarations: KeyframeDeclaration[];
  selector: string;
}
interface CompoundValue {
  value: string;
  [modifier: string]: string;
}
export interface ResolvedConfig {
  animate: Record<string, string>;
  blur: Record<string, string>;
  color: Record<string, string>;
  container: Record<string, string>;
  "drop-shadow": Record<string, string>;
  ease: Record<string, string>;
  extra: {
    apply: Record<string, ApplyRule>;
    keyframes: Record<string, KeyframeStep[]>;
    spacing: Record<string, string>;
  };
  font: Record<string, string | CompoundValue>;
  "font-weight": Record<string, string>;
  "inset-shadow": Record<string, string>;
  leading: Record<string, string>;
  radius: Record<string, string>;
  shadow: Record<string, string>;
  spacing: string;
  text: Record<string, string | CompoundValue>;
  "text-shadow": Record<string, string>;
  tracking: Record<string, string>;
}
export interface CacheOptions {
  cssPath?: string;
  extendPath?: string;
  jsonPath?: string;
  onCacheUpdate?: (cache: Record<string, string>, config: ResolvedConfig) => void;
  readFile: (path: string) => string | null;
  themePath?: string;
  writeFile: (path: string, content: string) => Promise<void>;
}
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
export {};