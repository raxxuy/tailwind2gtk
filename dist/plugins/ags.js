import { createPlugin } from "../base.js";
import Gio from "gi://Gio";
// src/plugins/ags.ts
const readFile = (path) => {
	try {
		const [, contents] = Gio.File.new_for_path(path).load_contents(null);
		return new TextDecoder().decode(contents);
	} catch {
		return null;
	}
};
const writeFile = (path, content) => new Promise((resolve, reject) => {
	const file = Gio.File.new_for_path(path);
	const bytes = new TextEncoder().encode(content);
	file.replace_contents_async(bytes, null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null, (_, result) => {
		try {
			file.replace_contents_finish(result);
			resolve();
		} catch (e) {
			reject(e);
		}
	});
});
const agsPlugin = (options) => {
	const plugin = createPlugin({
		name: "ags",
		options,
		readFile,
		writeFile
	});
	const cleanups = /* @__PURE__ */ new Map();
	const connected = /* @__PURE__ */ new WeakSet();
	const scanWidget = (widget) => {
		const classes = [...widget.get_css_classes()];
		if (!connected.has(widget)) {
			connected.add(widget);
			const handlerId = widget.connect("notify::css-classes", () => {
				plugin.run(scanWidget(widget));
			});
			cleanups.set(widget, () => {
				widget.disconnect(handlerId);
				connected.delete(widget);
				cleanups.delete(widget);
			});
		}
		let child = widget.get_first_child();
		while (child) {
			classes.push(...scanWidget(child));
			child = child.get_next_sibling();
		}
		return classes;
	};
	const unscanWidget = (widget) => {
		const cleanup = cleanups.get(widget);
		if (cleanup) cleanup();
		let child = widget.get_first_child();
		while (child) {
			unscanWidget(child);
			child = child.get_next_sibling();
		}
	};
	return {
		...plugin,
		scan: (root) => plugin.run(scanWidget(root)),
		unscan: unscanWidget,
		cleanupWidget: (widget) => unscanWidget(widget)
	};
};
export { agsPlugin };
