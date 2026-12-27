import { existsSync, readFileSync, writeFile } from "node:fs";
import { createPlugin } from "../base.js";
// src/plugins/node.ts
const nodePlugin = (options) => createPlugin({
	name: "node",
	options,
	readFile: (path) => existsSync(path) ? readFileSync(path, "utf-8") : null,
	writeFile: (path, content) => new Promise((resolve, reject) => {
		writeFile(path, content, "utf-8", (err) => {
			if (err) reject(err);
			else resolve();
		});
	})
});
export { nodePlugin };
