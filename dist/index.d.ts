import { CacheOptions, Plugin, ResolvedConfig } from "./plugin.js";
import { agsPlugin } from "./plugins/ags.js";
import { nodePlugin } from "./plugins/node.js";
export declare const updateCache: (classes: string[], options: CacheOptions) => Promise<void>;
type VariantKind = "pseudo" | "selector" | "arbitrary" | "media";
interface Variant {
  kind: VariantKind;
  query?: string;
  value?: string;
}
interface ParsedClass {
  raw: string;
  utility: string;
  variants: Variant[];
}
interface StyleRule {
  children?: StyleRule[];
  properties: Record<string, string>;
  selector?: string;
}
export declare const compile: (classes: string[], config: ResolvedConfig) => Record<string, string>;
export declare const createPlugin: (plugin: Omit<Plugin, "run">) => Plugin;
export { type ParsedClass, type Plugin, type StyleRule, type Variant, agsPlugin, nodePlugin };