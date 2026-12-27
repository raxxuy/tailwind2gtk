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
const withSiblings = (widget) => widget ? [widget, ...withSiblings(widget.get_next_sibling())] : [];
const getChildren = (widget) => withSiblings(widget.get_first_child());
const agsPlugin = (options) => {
	const plugin = createPlugin({
		name: "ags",
		options,
		readFile,
		writeFile
	});
	const handlers = /* @__PURE__ */ new Map();
	const connectWidget = (widget) => {
		if (handlers.has(widget)) return;
		const handlerId = widget.connect("notify::css-classes", () => {
			plugin.run(scanWidget(widget));
		});
		handlers.set(widget, handlerId);
	};
	const disconnectWidget = (widget) => {
		const handlerId = handlers.get(widget);
		if (handlerId === void 0) return;
		widget.disconnect(handlerId);
		handlers.delete(widget);
	};
	const scanWidget = (widget) => {
		connectWidget(widget);
		return [...widget.get_css_classes(), ...getChildren(widget).flatMap((child) => scanWidget(child))];
	};
	const unscanWidget = (widget) => {
		disconnectWidget(widget);
		for (const child of getChildren(widget)) unscanWidget(child);
	};
	return {
		...plugin,
		scan: (root) => plugin.run(scanWidget(root)),
		unscan: unscanWidget,
		cleanupWidget: (widget) => unscanWidget(widget)
	};
};
export { agsPlugin };
