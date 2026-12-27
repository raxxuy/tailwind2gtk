import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "index.ts",
    "plugins/ags": "src/plugins/ags.ts",
    "plugins/node": "src/plugins/node.ts",
  },
  deps: {
    neverBundle: [/^gi:\/\//, /^node:/]
  },
  dts: true,
  hash: false,
  platform: "neutral",
});
