// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
// src/compiler/parser.ts
const PSEUDO_CLASSES = /* @__PURE__ */ new Set([
	"link",
	"visited",
	"active",
	"hover",
	"focus",
	"focus-within",
	"focus-visible",
	"disabled",
	"checked",
	"indeterminate",
	"backdrop",
	"selected",
	"not",
	"dir",
	"drop",
	"root"
]);
const PSEUDO_SHORTHANDS = {
	first: "first-child",
	last: "last-child",
	only: "only-child",
	odd: "nth-child(odd)",
	even: "nth-child(even)"
};
const MEDIA_QUERIES = {
	dark: "@media (prefers-color-scheme: dark)",
	light: "@media (prefers-color-scheme: light)",
	"contrast-more": "@media (prefers-contrast: more)",
	"contrast-less": "@media (prefers-contrast: less)",
	"motion-reduce": "@media (prefers-reduced-motion: reduce)",
	"motion-safe": "@media (prefers-reduced-motion: no-preference)"
};
const NTH_BRACKET_RE = /^(nth|nth-last)-\[(.+)\]$/;
const NOT_RE = /^not-(.+)$/;
const resolvePseudoArg = (arg) => {
	const nthMatch = arg.match(NTH_BRACKET_RE);
	if (nthMatch) {
		const [, prefix, nthArg] = nthMatch;
		return `${prefix === "nth" ? "nth-child" : "nth-last-child"}(${nthArg})`;
	}
	const notMatch = arg.match(NOT_RE);
	if (notMatch) return `not(:${resolvePseudoArg(notMatch[1])})`;
	if (Object.hasOwn(PSEUDO_SHORTHANDS, arg)) return PSEUDO_SHORTHANDS[arg];
	if (PSEUDO_CLASSES.has(arg)) return arg;
	throw new Error(`Unknown pseudo-class in not(): ${arg}`);
};
/**
* Splits a class string into segments
* @example "[&:nth-child(2n)]:hover:bg-blue-500" -> ["[&:nth-child(2n)]", "hover", "bg-blue-500"]
*/
const tokenizeClass = (cls) => {
	const segments = [""];
	const openBrackets = [];
	for (const char of cls) {
		if (char === ":" && openBrackets.length === 0) {
			segments.push("");
			continue;
		}
		if (char === "[" || char === "(") openBrackets.push(char);
		if ((char === "]" || char === ")") && !openBrackets.pop()) throw new Error(`Unbalanced brackets in class string: ${cls}`);
		segments[segments.length - 1] += char;
	}
	if (openBrackets.length > 0) throw new Error(`Unbalanced brackets in class string: ${cls}`);
	if (!segments.at(-1)) segments.pop();
	return segments;
};
/**
* Transforms a raw token segment into a strongly-typed {@link Variant}.
*/
const classifyVariantSegment = (segment) => {
	if (segment.startsWith("[") && segment.endsWith("]")) return {
		kind: "arbitrary",
		value: segment
	};
	if (Object.hasOwn(MEDIA_QUERIES, segment)) return {
		kind: "media",
		query: MEDIA_QUERIES[segment]
	};
	if (segment === "*" || segment === "**") return {
		kind: "selector",
		value: segment
	};
	if (NTH_BRACKET_RE.test(segment)) return {
		kind: "pseudo",
		value: resolvePseudoArg(segment)
	};
	if (NOT_RE.test(segment)) return {
		kind: "pseudo",
		value: `not(:${resolvePseudoArg(segment.slice(4))})`
	};
	if (Object.hasOwn(PSEUDO_SHORTHANDS, segment)) return {
		kind: "pseudo",
		value: resolvePseudoArg(segment)
	};
	const openParenIndex = segment.indexOf("(");
	const basePseudoName = openParenIndex !== -1 ? segment.slice(0, openParenIndex) : segment;
	if (PSEUDO_CLASSES.has(basePseudoName)) return {
		kind: "pseudo",
		value: segment
	};
	throw new Error(`Unknown variant segment: ${segment}`);
};
/**
* Converts a raw utility string into a {@link ParsedClass} object.
*/
const parseClass = (rawClass) => {
	if (/[;{}]/.test(rawClass)) throw new Error(`Invalid character in class string: ${rawClass}`);
	const tokens = tokenizeClass(rawClass);
	const utility = tokens.at(-1) ?? "";
	if (/^[^[(]*--|-$/.test(utility)) throw new Error(`Misplaced minus in class string: ${rawClass}`);
	return {
		raw: rawClass,
		utility,
		variants: tokens.slice(0, -1).map(classifyVariantSegment).filter((variant) => !!variant)
	};
};
// src/resolvers/arbitrary.ts
const parseArbitrary = (value) => {
	if (!value.startsWith("[") || !value.endsWith("]")) return null;
	return value.slice(1, -1).replace(/_/g, " ");
};
// src/types/core.ts
const isMediaVariant = (v) => v.kind === "media" && typeof v.query === "string";
const isPseudoVariant = (v) => v.kind === "pseudo" && typeof v.value === "string";
const isSelectorVariant = (v) => v.kind === "selector" && typeof v.value === "string";
const isArbitraryVariant = (v) => v.kind === "arbitrary" && typeof v.value === "string";
// src/compiler/escape.ts
const escapeClass = (cls) => cls.replace(/[^\w\-\u0080-\uffff]/g, "\\$&");
// src/utilities/backgrounds/backgroundClip.ts
const CLIP_MAP = {
	border: "border-box",
	padding: "padding-box",
	content: "content-box"
};
const resolveBackgroundClipValue = (utility) => {
	const match = utility.match(/^bg-clip-(.*)$/);
	if (!match) return null;
	if (Object.hasOwn(CLIP_MAP, match[1])) return CLIP_MAP[match[1]];
	return null;
};
const resolveBackgroundClip = ({ utility }) => {
	const value = resolveBackgroundClipValue(utility);
	if (!value) return null;
	return { properties: { "background-clip": value } };
};
// src/resolvers/token.ts
const unwrapVarRef = (value, extra) => {
	const prefix = extra ? `${extra}:` : "";
	return value.match(new RegExp(`^\\(${prefix}(--[^)]+)\\)$`))?.[1] ?? null;
};
const resolveToken = ({ value, tokenMap, formatVar, extra, validator }) => {
	if (tokenMap && Object.hasOwn(tokenMap, value)) return formatVar ? formatVar(value) : null;
	const varRef = unwrapVarRef(value, extra);
	if (varRef) return `var(${varRef})`;
	const arbitrary = parseArbitrary(value);
	if (arbitrary && (!validator || validator(arbitrary))) return arbitrary;
	return null;
};
// src/resolvers/color.ts
const COLOR_FUNC_PATTERN = /^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\(/i;
const HEX_PATTERN = /^#[0-9a-f]{3,8}$/i;
const COLOR_FN_RE = /rgba?\((?:[^()]|\([^()]*\))+\)/g;
const statics = {
	inherit: "inherit",
	current: "currentColor",
	transparent: "transparent"
};
const parseAlphaSuffix = (utility) => {
	const match = utility.match(/^(.+)\/(\d+(?:\.\d+)?)$/);
	if (!match) return {
		base: utility,
		alpha: null
	};
	return {
		base: match[1],
		alpha: match[2]
	};
};
const injectColorVar = (value, varName, alpha) => value.replace(COLOR_FN_RE, (match) => {
	return `var(${varName}, ${alpha ? `oklab(from ${match} l a b / ${alpha}%)` : match})`;
});
const looksLikeColor = (value) => HEX_PATTERN.test(value) || COLOR_FUNC_PATTERN.test(value);
const resolveColor = (value, config, extra) => {
	if (Object.hasOwn(statics, value)) return statics[value];
	const { base, alpha } = parseAlphaSuffix(value);
	const color = resolveToken({
		value: base,
		tokenMap: config.color,
		formatVar: (name) => `var(--color-${name})`,
		extra,
		validator: looksLikeColor
	});
	if (!color || !alpha) return color;
	return `oklch(from ${color} l c h / ${alpha}%)`;
};
// src/utilities/backgrounds/backgroundColor.ts
const resolveBackgroundColor = ({ utility, config }) => {
	const match = utility.match(/^bg-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return { properties: { "background-color": resolved } };
};
// src/utilities/backgrounds/backgroundOrigin.ts
const ORIGIN_MAP = {
	border: "border-box",
	padding: "padding-box",
	content: "content-box"
};
const resolveBackgroundOriginValue = (utility) => {
	const match = utility.match(/^bg-origin-(.*)$/);
	if (!match) return null;
	if (Object.hasOwn(ORIGIN_MAP, match[1])) return ORIGIN_MAP[match[1]];
	return null;
};
const resolveBackgroundOrigin = ({ utility }) => {
	const value = resolveBackgroundOriginValue(utility);
	if (!value) return null;
	return { properties: { "background-origin": value } };
};
// src/utilities/backgrounds/backgroundPosition.ts
const POSITION_MAP$1 = {
	top: "top",
	right: "right",
	bottom: "bottom",
	left: "left",
	center: "center",
	"top-left": "top left",
	"top-right": "top right",
	"bottom-left": "bottom left",
	"bottom-right": "bottom right"
};
const resolveBackgroundPositionValue = (utility) => {
	const match = utility.match(/^bg-(.*)$/);
	if (!match) return null;
	if (Object.hasOwn(POSITION_MAP$1, match[1])) return POSITION_MAP$1[match[1]];
	const positionMatch = utility.match(/^bg-position-(.*)$/);
	if (!positionMatch) return null;
	return resolveToken({ value: positionMatch[1] });
};
const resolveBackgroundPosition = ({ utility }) => {
	const value = resolveBackgroundPositionValue(utility);
	if (!value) return null;
	return { properties: { "background-position": value } };
};
// src/utilities/backgrounds/backgroundRepeat.ts
const resolveBackgroundRepeat = ({ utility }) => {
	const match = utility.match(/^bg-(repeat|no-repeat|repeat-x|repeat-y|repeat-round|repeat-space)$/);
	if (!match) return null;
	return { properties: { "background-repeat": match[1].replace(/^repeat-(?=round|space)/, "") } };
};
// src/utilities/backgrounds/backgroundSize.ts
const resolveBackgroundSizeValue = (utility) => {
	if (utility === "bg-auto") return "auto";
	if (utility === "bg-cover") return "cover";
	if (utility === "bg-contain") return "contain";
	const match = utility.match(/^bg-size-(.*)$/);
	if (!match) return null;
	return resolveToken({ value: match[1] });
};
const resolveBackgroundSize = ({ utility }) => {
	const value = resolveBackgroundSizeValue(utility);
	if (!value) return null;
	return { properties: { "background-size": value } };
};
// src/utilities/backgrounds/index.ts
var backgrounds_exports = /* @__PURE__ */ __exportAll({
	resolveBackgroundClip: () => resolveBackgroundClip,
	resolveBackgroundColor: () => resolveBackgroundColor,
	resolveBackgroundOrigin: () => resolveBackgroundOrigin,
	resolveBackgroundPosition: () => resolveBackgroundPosition,
	resolveBackgroundRepeat: () => resolveBackgroundRepeat,
	resolveBackgroundSize: () => resolveBackgroundSize
});
// src/resolvers/sign.ts
const splitSign = (value) => {
	const negative = value.startsWith("-");
	return {
		negative,
		raw: negative ? value.slice(1) : value,
		sign: negative ? "-" : ""
	};
};
// src/resolvers/sided.ts
const resolveSidedProperty = ({ utility, sideMap, resolveValue, allowNegative = false, allowBare = false, formatProperty }) => {
	const { negative, raw, sign } = splitSign(utility);
	if (negative && !allowNegative) return null;
	const prefixes = Object.keys(sideMap).sort((a, b) => b.length - a.length);
	const isBare = allowBare && prefixes.includes(raw);
	const prefix = isBare ? raw : prefixes.find((candidate) => raw.startsWith(`${candidate}-`));
	if (prefix === void 0) return null;
	const resolved = resolveValue(isBare ? "" : `${sign}${raw.slice(prefix.length + 1)}`);
	if (!resolved) return null;
	return Object.fromEntries(sideMap[prefix].map((property) => [property, formatProperty ? formatProperty(property, resolved) : resolved]));
};
// src/utilities/borders/borderColor.ts
const COLOR_PROPERTY_MAP = {
	border: ["border-color"],
	"border-x": ["border-left-color", "border-right-color"],
	"border-y": ["border-top-color", "border-bottom-color"],
	"border-t": ["border-top-color"],
	"border-r": ["border-right-color"],
	"border-b": ["border-bottom-color"],
	"border-l": ["border-left-color"]
};
const resolveBorderColor = ({ utility, config }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: COLOR_PROPERTY_MAP,
		resolveValue: (v) => resolveColor(v, config)
	});
	return properties ? { properties } : null;
};
const resolveDivideColor = ({ utility, config }) => {
	const match = utility.match(/^divide-(.+)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return wrapChild("& > :not(:last-child)", { "border-color": resolved });
};
// src/utilities/borders/borderRadius.ts
const SIDES_PROPERTY_MAP = {
	rounded: ["border-radius"],
	"rounded-t": ["border-top-left-radius", "border-top-right-radius"],
	"rounded-r": ["border-top-right-radius", "border-bottom-right-radius"],
	"rounded-b": ["border-bottom-right-radius", "border-bottom-left-radius"],
	"rounded-l": ["border-top-left-radius", "border-bottom-left-radius"],
	"rounded-tl": ["border-top-left-radius"],
	"rounded-tr": ["border-top-right-radius"],
	"rounded-br": ["border-bottom-right-radius"],
	"rounded-bl": ["border-bottom-left-radius"]
};
const resolveRadiusValue = (value, config) => {
	if (!value) return "0.25rem";
	if (value === "none") return "0";
	if (value === "full") return "9999px";
	return resolveToken({
		value,
		tokenMap: config.radius,
		formatVar: (v) => `var(--radius-${v})`
	});
};
const resolveBorderRadius = ({ utility, config }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: SIDES_PROPERTY_MAP,
		resolveValue: (v) => resolveRadiusValue(v, config),
		allowBare: true
	});
	return properties ? { properties } : null;
};
// src/utilities/borders/borderStyle.ts
const resolveBorderStyle = ({ utility }) => {
	const match = utility.match(/^border-(solid|dashed|dotted|double|hidden|none)$/);
	if (!match) return null;
	return { properties: {
		"--tw-border-style": match[1],
		"border-style": match[1]
	} };
};
const resolveDivideStyle = ({ utility }) => {
	const match = utility.match(/^divide-(solid|dashed|dotted|double|hidden|none)$/);
	if (!match) return null;
	return wrapChild("& > :not(:last-child)", {
		"--tw-border-style": match[1],
		"border-style": match[1]
	});
};
// src/compiler/runtime/variables.ts
const TW_VARIABLES = {
	"space-x": "space-x-reverse",
	"space-y": "space-y-reverse",
	from: "gradient-from",
	"from-position": "gradient-from-position",
	via: "gradient-via",
	"via-position": "gradient-via-position",
	to: "gradient-to",
	"to-position": "gradient-to-position",
	"border-style": "border-style",
	"outline-style": "outline-style",
	"divide-x": "divide-x-reverse",
	"divide-y": "divide-y-reverse",
	leading: "leading",
	"font-weight": "font-weight",
	ordinal: "ordinal",
	"slashed-zero": "slashed-zero",
	"lining-nums": "numeric-figure",
	"oldstyle-nums": "numeric-figure",
	"proportional-nums": "numeric-spacing",
	"tabular-nums": "numeric-spacing",
	"diagonal-fractions": "numeric-fraction",
	"stacked-fractions": "numeric-fraction"
};
const getTailwindVariable = (key) => Object.hasOwn(TW_VARIABLES, key) ? `--tw-${TW_VARIABLES[key]}` : null;
// src/resolvers/number.ts
const NUMBER_RE = /^\d*\.?\d+$/;
const resolveNumber = (value, { extra, px = true, spacing = true, tokens = {}, unit = "" } = {}) => {
	const { negative, raw, sign } = splitSign(value);
	const token = raw.replace(".", "_");
	if (Object.hasOwn(tokens, token)) return negative ? `calc(var(--spacing-${token}) * -1)` : `var(--spacing-${token})`;
	if (px && raw === "px") return `${sign}1px`;
	const arbitrary = parseArbitrary(raw);
	if (arbitrary) return negative ? `calc(${arbitrary} * -1)` : arbitrary;
	const varRef = unwrapVarRef(raw, extra);
	if (varRef) return negative ? `calc(var(${varRef}) * -1)` : `var(${varRef})`;
	if (!NUMBER_RE.test(raw)) return null;
	const num = Number(raw);
	if (spacing) return `calc(var(--spacing) * ${negative ? -num : num})`;
	return negative ? `calc(${num}${unit} * -1)` : `${num}${unit}`;
};
// src/utilities/borders/borderWidth.ts
const WIDTH_PROPERTY_MAP = {
	border: ["border-width"],
	"border-x": ["border-left-width", "border-right-width"],
	"border-y": ["border-top-width", "border-bottom-width"],
	"border-t": ["border-top-width"],
	"border-r": ["border-right-width"],
	"border-b": ["border-bottom-width"],
	"border-l": ["border-left-width"]
};
const STYLE_PROPERTY_MAP = {
	border: ["border-style"],
	"border-x": ["border-left-style", "border-right-style"],
	"border-y": ["border-top-style", "border-bottom-style"],
	"border-t": ["border-top-style"],
	"border-r": ["border-right-style"],
	"border-b": ["border-bottom-style"],
	"border-l": ["border-left-style"]
};
const resolveWidthValue$1 = (value) => {
	if (!value) return "1px";
	return resolveNumber(value, {
		px: false,
		spacing: false,
		extra: "length",
		unit: "px"
	});
};
const resolveBorderWidth = ({ utility }) => {
	const width = resolveSidedProperty({
		utility,
		sideMap: WIDTH_PROPERTY_MAP,
		resolveValue: resolveWidthValue$1,
		allowBare: true
	});
	if (!width) return null;
	const style = resolveSidedProperty({
		utility,
		sideMap: STYLE_PROPERTY_MAP,
		resolveValue: () => "var(--tw-border-style)",
		allowBare: true
	});
	if (!style) return null;
	return { properties: {
		...width,
		...style
	} };
};
const resolveDivide = ({ utility }) => {
	const match = utility.match(/^divide-(x|y)(?:-(reverse|.+))?$/);
	if (!match) return null;
	const [, axis, value = ""] = match;
	const reverseVar = getTailwindVariable(`divide-${axis}`);
	if (!reverseVar) return null;
	if (value === "reverse") return wrapChild("& > :not(:last-child)", { [reverseVar]: "1" });
	const resolved = resolveWidthValue$1(value);
	if (!resolved) return null;
	const [styleStart, styleEnd] = STYLE_PROPERTY_MAP[`border-${axis}`];
	const [start, end] = WIDTH_PROPERTY_MAP[`border-${axis}`];
	return wrapChild("& > :not(:last-child)", {
		[reverseVar]: "0",
		[styleStart]: "var(--tw-border-style)",
		[styleEnd]: "var(--tw-border-style)",
		[start]: `calc(${resolved} * var(${reverseVar}))`,
		[end]: `calc(${resolved} * calc(1 - var(${reverseVar})))`
	});
};
// src/utilities/borders/outlineColor.ts
const resolveOutlineColor = ({ utility, config }) => {
	const match = utility.match(/^outline-(.+)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return { properties: { "outline-color": resolved } };
};
// src/utilities/borders/outlineOffset.ts
const resolveOutlineOffset = ({ utility }) => {
	const match = utility.match(/^(-?)outline-offset-(.*)$/);
	if (!match) return null;
	const [, negative, value] = match;
	const resolved = resolveNumber(`${negative}${value}`, {
		spacing: false,
		px: false,
		unit: "px"
	});
	if (!resolved) return null;
	return { properties: { "outline-offset": resolved } };
};
// src/utilities/borders/outlineStyle.ts
const STYLE_SET = /* @__PURE__ */ new Set([
	"solid",
	"dashed",
	"dotted",
	"double",
	"none"
]);
const resolveOutlineStyle = ({ utility }) => {
	if (utility === "outline-hidden") return { properties: {
		"--tw-outline-style": "none",
		"outline-style": "none"
	} };
	const match = utility.match(/^outline-(.+)$/);
	if (!match) return null;
	if (STYLE_SET.has(match[1])) return { properties: {
		"--tw-outline-style": match[1],
		"outline-style": match[1]
	} };
	return null;
};
// src/utilities/borders/outlineWidth.ts
const resolveWidthValue = (value) => {
	if (!value) return "1px";
	return resolveNumber(value, {
		px: false,
		spacing: false,
		extra: "length",
		unit: "px"
	});
};
const resolveOutlineWidth = ({ utility }) => {
	const match = utility.match(/^outline(?:-(.+))?$/);
	if (!match) return null;
	const resolved = resolveWidthValue(match[1]);
	if (!resolved) return null;
	return { properties: {
		"outline-style": "var(--tw-outline-style)",
		"outline-width": resolved
	} };
};
// src/utilities/borders/index.ts
var borders_exports = /* @__PURE__ */ __exportAll({
	resolveBorderColor: () => resolveBorderColor,
	resolveBorderRadius: () => resolveBorderRadius,
	resolveBorderStyle: () => resolveBorderStyle,
	resolveBorderWidth: () => resolveBorderWidth,
	resolveDivide: () => resolveDivide,
	resolveDivideColor: () => resolveDivideColor,
	resolveDivideStyle: () => resolveDivideStyle,
	resolveOutlineColor: () => resolveOutlineColor,
	resolveOutlineOffset: () => resolveOutlineOffset,
	resolveOutlineStyle: () => resolveOutlineStyle,
	resolveOutlineWidth: () => resolveOutlineWidth
});
// src/utilities/effects/backgroundBlendMode.ts
const BLEND_MODE_SET = /* @__PURE__ */ new Set([
	"normal",
	"multiply",
	"screen",
	"overlay",
	"darken",
	"lighten",
	"color-dodge",
	"color-burn",
	"hard-light",
	"soft-light",
	"difference",
	"exclusion",
	"hue",
	"saturation",
	"color",
	"luminosity"
]);
const resolveBackgroundBlendMode = ({ utility }) => {
	const match = utility.match(/^bg-blend-(.*)$/);
	if (!match) return null;
	const [, value] = match;
	if (BLEND_MODE_SET.has(value)) return { properties: { "background-blend-mode": value } };
	return null;
};
// src/utilities/effects/boxShadow.ts
const BOX_SHADOW_VALUE = "var(--tw-inset-shadow), var(--tw-inset-ring-shadow), var(--tw-ring-offset-shadow), var(--tw-ring-shadow), var(--tw-shadow)";
const resolveBoxShadowValue = (utility, config) => {
	if (utility === "shadow-none") return "0 0 #0000";
	const { base, alpha } = parseAlphaSuffix(utility);
	const match = base.match(/^shadow-(.+)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config.shadow,
		formatVar: (v) => injectColorVar(config.shadow[v], "--tw-shadow-color", alpha ?? void 0)
	});
};
const resolveBoxShadow = ({ utility, config }) => {
	const value = resolveBoxShadowValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-shadow": value,
		"box-shadow": BOX_SHADOW_VALUE
	} };
};
const resolveBoxShadowColor = ({ utility, config }) => {
	const match = utility.match(/^shadow-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-shadow-color": resolved } };
};
const resolveInsetShadowValue = (utility, config) => {
	if (utility === "inset-shadow-none") return "inset 0 0 #0000";
	const { base, alpha } = parseAlphaSuffix(utility);
	const match = base.match(/^inset-shadow-(.+)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config["inset-shadow"],
		formatVar: (v) => injectColorVar(config["inset-shadow"][v], "--tw-inset-shadow-color", alpha ?? void 0)
	});
};
const resolveInsetShadow = ({ utility, config }) => {
	const value = resolveInsetShadowValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-inset-shadow": value,
		"box-shadow": BOX_SHADOW_VALUE
	} };
};
const resolveInsetShadowColor = ({ utility, config }) => {
	const match = utility.match(/^inset-shadow-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-inset-shadow-color": resolved } };
};
const resolveRingValue = (utility) => {
	if (utility === "ring") return "1px";
	const match = utility.match(/^ring-(.+)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "px"
	});
};
const resolveRing = ({ utility }) => {
	const value = resolveRingValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-ring-shadow": `var(--tw-ring-inset,) 0 0 0 calc(${value} + var(--tw-ring-offset-width)) var(--tw-ring-color, currentcolor)`,
		"box-shadow": BOX_SHADOW_VALUE
	} };
};
const resolveRingColor = ({ utility, config }) => {
	const match = utility.match(/^ring-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-ring-color": resolved } };
};
const resolveInsetRingValue = (utility) => {
	if (utility === "inset-ring") return "1px";
	const match = utility.match(/^inset-ring-(.+)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "px"
	});
};
const resolveInsetRing = ({ utility }) => {
	const value = resolveInsetRingValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-inset-ring-shadow": `inset 0 0 0 ${value} var(--tw-inset-ring-color, currentcolor)`,
		"box-shadow": BOX_SHADOW_VALUE
	} };
};
const resolveInsetRingColor = ({ utility, config }) => {
	const match = utility.match(/^inset-ring-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-inset-ring-color": resolved } };
};
const resolveRingOffsetWidthValue = (utility) => {
	const match = utility.match(/^ring-offset-(.+)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "px"
	});
};
const resolveRingOffsetWidth = ({ utility }) => {
	const value = resolveRingOffsetWidthValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-ring-offset-width": value,
		"--tw-ring-offset-shadow": "var(--tw-ring-inset,) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color)"
	} };
};
const resolveRingOffsetColor = ({ utility, config }) => {
	const match = utility.match(/^ring-offset-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-ring-offset-color": resolved } };
};
// src/utilities/effects/opacity.ts
const resolveOpacityValue = (utility) => {
	const match = utility.match(/^opacity-(.*)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
};
const resolveOpacity = ({ utility }) => {
	const value = resolveOpacityValue(utility);
	if (!value) return null;
	return { properties: { opacity: value } };
};
// src/utilities/effects/textShadow.ts
const resolveTextShadowValue = (utility, config) => {
	if (utility === "text-shadow-none") return "none";
	const { base, alpha } = parseAlphaSuffix(utility);
	const match = base.match(/^text-shadow-(.+)$/);
	if (!match) return null;
	const [, value] = match;
	return resolveToken({
		value,
		tokenMap: config["text-shadow"],
		formatVar: (v) => injectColorVar(config["text-shadow"][v], "--tw-text-shadow-color", alpha ?? void 0)
	});
};
const resolveTextShadow = ({ utility, config }) => {
	const value = resolveTextShadowValue(utility, config);
	if (!value) return null;
	return { properties: { "text-shadow": value } };
};
const resolveTextShadowColor = ({ utility, config }) => {
	const match = utility.match(/^text-shadow-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: { "--tw-text-shadow-color": resolved } };
};
// src/utilities/effects/index.ts
var effects_exports = /* @__PURE__ */ __exportAll({
	resolveBackgroundBlendMode: () => resolveBackgroundBlendMode,
	resolveBoxShadow: () => resolveBoxShadow,
	resolveBoxShadowColor: () => resolveBoxShadowColor,
	resolveInsetRing: () => resolveInsetRing,
	resolveInsetRingColor: () => resolveInsetRingColor,
	resolveInsetShadow: () => resolveInsetShadow,
	resolveInsetShadowColor: () => resolveInsetShadowColor,
	resolveOpacity: () => resolveOpacity,
	resolveRing: () => resolveRing,
	resolveRingColor: () => resolveRingColor,
	resolveRingOffsetColor: () => resolveRingOffsetColor,
	resolveRingOffsetWidth: () => resolveRingOffsetWidth,
	resolveTextShadow: () => resolveTextShadow,
	resolveTextShadowColor: () => resolveTextShadowColor
});
// src/utilities/filters/backdropBlur.ts
const resolveBackdropBlurValue = (utility, config) => {
	if (utility === "backdrop-blur") return "blur(8px)";
	if (utility === "backdrop-blur-none") return "initial";
	const match = utility.match(/^backdrop-blur-(.*)$/);
	if (!match) return null;
	const resolved = resolveToken({
		value: match[1],
		tokenMap: config.blur,
		formatVar: (v) => `var(--blur-${v})`
	});
	return resolved && `blur(${resolved})`;
};
const resolveBackdropBlur = ({ utility, config }) => {
	const value = resolveBackdropBlurValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-blur": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropBrightness.ts
const resolveBackdropBrightnessValue = (utility) => {
	const match = utility.match(/^backdrop-brightness-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `brightness(${resolved})`;
};
const resolveBackdropBrightness = ({ utility }) => {
	const value = resolveBackdropBrightnessValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-brightness": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropContrast.ts
const resolveBackdropContrastValue = (utility) => {
	const match = utility.match(/^backdrop-contrast-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `contrast(${resolved})`;
};
const resolveBackdropContrast = ({ utility }) => {
	const value = resolveBackdropContrastValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-contrast": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropFilter.ts
const resolveBackdropFilterValue = (utility) => {
	if (utility === "backdrop-filter-none") return "none";
	const match = utility.match(/^backdrop-filter-(.*)$/);
	if (!match) return null;
	return resolveToken({ value: match[1] });
};
const resolveBackdropFilter = ({ utility }) => {
	const value = resolveBackdropFilterValue(utility);
	if (!value) return null;
	return { properties: { "backdrop-filter": value } };
};
// src/utilities/filters/backdropGrayscale.ts
const resolveBackdropGrayscaleValue = (utility) => {
	if (utility === "backdrop-grayscale") return "grayscale(100%)";
	const match = utility.match(/^backdrop-grayscale-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `grayscale(${resolved})`;
};
const resolveBackdropGrayscale = ({ utility }) => {
	const value = resolveBackdropGrayscaleValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-grayscale": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropHueRotate.ts
const resolveBackdropHueRotateValue = (utility) => {
	const match = utility.match(/^(-?)backdrop-hue-rotate-(.*)$/);
	if (!match) return null;
	const [, negative, value] = match;
	const resolved = resolveNumber(`${negative}${value}`, {
		px: false,
		spacing: false,
		unit: "deg"
	});
	return resolved && `hue-rotate(${resolved})`;
};
const resolveBackdropHueRotate = ({ utility }) => {
	const value = resolveBackdropHueRotateValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-hue-rotate": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropInvert.ts
const resolveBackdropInvertValue = (utility) => {
	if (utility === "backdrop-invert") return "invert(100%)";
	const match = utility.match(/^backdrop-invert-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `invert(${resolved})`;
};
const resolveBackdropInvert = ({ utility }) => {
	const value = resolveBackdropInvertValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-invert": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropOpacity.ts
const resolveBackdropOpacityValue = (utility) => {
	const match = utility.match(/^backdrop-opacity-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `opacity(${resolved})`;
};
const resolveBackdropOpacity = ({ utility }) => {
	const value = resolveBackdropOpacityValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-opacity": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropSaturate.ts
const resolveBackdropSaturateValue = (utility) => {
	const match = utility.match(/^backdrop-saturate-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `saturate(${resolved})`;
};
const resolveBackdropSaturate = ({ utility }) => {
	const value = resolveBackdropSaturateValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-saturate": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/backdropSepia.ts
const resolveBackdropSepiaValue = (utility) => {
	if (utility === "backdrop-sepia") return "sepia(100%)";
	const match = utility.match(/^backdrop-sepia-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `sepia(${resolved})`;
};
const resolveBackdropSepia = ({ utility }) => {
	const value = resolveBackdropSepiaValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-backdrop-sepia": value,
		"backdrop-filter": "var(--tw-backdrop-blur,) var(--tw-backdrop-brightness,) var(--tw-backdrop-contrast,) var(--tw-backdrop-grayscale,) var(--tw-backdrop-hue-rotate,) var(--tw-backdrop-invert,) var(--tw-backdrop-opacity,) var(--tw-backdrop-saturate,) var(--tw-backdrop-sepia,)"
	} };
};
// src/utilities/filters/blur.ts
const resolveBlurValue = (utility, config) => {
	if (utility === "blur") return "blur(8px)";
	if (utility === "blur-none") return "initial";
	const match = utility.match(/^blur-(.*)$/);
	if (!match) return null;
	const resolved = resolveToken({
		value: match[1],
		tokenMap: config.blur,
		formatVar: (v) => `var(--blur-${v})`
	});
	return resolved && `blur(${resolved})`;
};
const resolveBlur = ({ utility, config }) => {
	const value = resolveBlurValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-blur": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/brightness.ts
const resolveBrightnessValue = (utility) => {
	const match = utility.match(/^brightness-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `brightness(${resolved})`;
};
const resolveBrightness = ({ utility }) => {
	const value = resolveBrightnessValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-brightness": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/contrast.ts
const resolveContrastValue = (utility) => {
	const match = utility.match(/^contrast-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `contrast(${resolved})`;
};
const resolveContrast = ({ utility }) => {
	const value = resolveContrastValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-contrast": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/dropShadow.ts
const resolveDropShadowValue = (utility, config) => {
	if (utility === "drop-shadow-none") return ["", null];
	const { base, alpha } = parseAlphaSuffix(utility);
	if (base === "drop-shadow") return ["drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow(0 1px 1px rgb(0 0 0 / 0.06))", alpha ? `drop-shadow(0 1px 2px ${injectColorVar("rgb(0 0 0 / 0.1)", "--tw-drop-shadow-color", alpha)}) drop-shadow(0 1px 1px ${injectColorVar("rgb(0 0 0 / 0.06)", "--tw-drop-shadow-color", alpha)})` : "drop-shadow(0 1px 2px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.1))) drop-shadow(0 1px 1px var(--tw-drop-shadow-color, rgb(0 0 0 / 0.06)))"];
	const match = base.match(/^drop-shadow-(.+)$/);
	if (!match) return null;
	const [, value] = match;
	const resolved = resolveToken({
		value,
		tokenMap: config["drop-shadow"],
		formatVar: (v) => [alpha ? "var(--tw-drop-shadow-size)" : `drop-shadow(var(--drop-shadow-${v}))`, `drop-shadow(${injectColorVar(config["drop-shadow"][v], "--tw-drop-shadow-color", alpha ?? void 0)})`]
	});
	if (!resolved) return null;
	if (typeof resolved === "string") return ["var(--tw-drop-shadow-size)", `drop-shadow(${injectColorVar(resolved, "--tw-drop-shadow-color", alpha ?? void 0)})`];
	return resolved;
};
const resolveDropShadow = ({ utility, config }) => {
	const value = resolveDropShadowValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-drop-shadow": value[0],
		...value[1] ? { "--tw-drop-shadow-size": value[1] } : {},
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
const resolveDropShadowColor = ({ utility, config }) => {
	const match = utility.match(/^drop-shadow-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config, "color");
	if (!resolved) return null;
	return { properties: {
		"--tw-drop-shadow-color": resolved,
		"--tw-drop-shadow": "var(--tw-drop-shadow-size)"
	} };
};
// src/utilities/filters/filter.ts
const resolveFilterValue = (utility) => {
	if (utility === "filter-none") return "none";
	const match = utility.match(/^filter-(.*)$/);
	if (!match) return null;
	return resolveToken({ value: match[1] });
};
const resolveFilter = ({ utility }) => {
	const value = resolveFilterValue(utility);
	if (!value) return null;
	return { properties: { filter: value } };
};
// src/utilities/filters/grayscale.ts
const resolveGrayscaleValue = (utility) => {
	if (utility === "grayscale") return "grayscale(100%)";
	const match = utility.match(/^grayscale-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `grayscale(${resolved})`;
};
const resolveGrayscale = ({ utility }) => {
	const value = resolveGrayscaleValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-grayscale": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/hueRotate.ts
const resolveHueRotateValue = (utility) => {
	const match = utility.match(/^(-?)hue-rotate-(.*)$/);
	if (!match) return null;
	const [, negative, value] = match;
	const resolved = resolveNumber(`${negative}${value}`, {
		px: false,
		spacing: false,
		unit: "deg"
	});
	return resolved && `hue-rotate(${resolved})`;
};
const resolveHueRotate = ({ utility }) => {
	const value = resolveHueRotateValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-hue-rotate": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/invert.ts
const resolveInvertValue = (utility) => {
	if (utility === "invert") return "invert(100%)";
	const match = utility.match(/^invert-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `invert(${resolved})`;
};
const resolveInvert = ({ utility }) => {
	const value = resolveInvertValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-invert": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/saturate.ts
const resolveSaturateValue = (utility) => {
	const match = utility.match(/^saturate-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `saturate(${resolved})`;
};
const resolveSaturate = ({ utility }) => {
	const value = resolveSaturateValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-saturate": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/sepia.ts
const resolveSepiaValue = (utility) => {
	if (utility === "sepia") return "sepia(100%)";
	const match = utility.match(/^sepia-(.*)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], {
		px: false,
		spacing: false,
		unit: "%"
	});
	return resolved && `sepia(${resolved})`;
};
const resolveSepia = ({ utility }) => {
	const value = resolveSepiaValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-sepia": value,
		filter: "var(--tw-blur,) var(--tw-brightness,) var(--tw-contrast,) var(--tw-grayscale,) var(--tw-hue-rotate,) var(--tw-invert,) var(--tw-saturate,) var(--tw-sepia,) var(--tw-drop-shadow,)"
	} };
};
// src/utilities/filters/index.ts
var filters_exports = /* @__PURE__ */ __exportAll({
	resolveBackdropBlur: () => resolveBackdropBlur,
	resolveBackdropBrightness: () => resolveBackdropBrightness,
	resolveBackdropContrast: () => resolveBackdropContrast,
	resolveBackdropFilter: () => resolveBackdropFilter,
	resolveBackdropGrayscale: () => resolveBackdropGrayscale,
	resolveBackdropHueRotate: () => resolveBackdropHueRotate,
	resolveBackdropInvert: () => resolveBackdropInvert,
	resolveBackdropOpacity: () => resolveBackdropOpacity,
	resolveBackdropSaturate: () => resolveBackdropSaturate,
	resolveBackdropSepia: () => resolveBackdropSepia,
	resolveBlur: () => resolveBlur,
	resolveBrightness: () => resolveBrightness,
	resolveContrast: () => resolveContrast,
	resolveDropShadow: () => resolveDropShadow,
	resolveDropShadowColor: () => resolveDropShadowColor,
	resolveFilter: () => resolveFilter,
	resolveGrayscale: () => resolveGrayscale,
	resolveHueRotate: () => resolveHueRotate,
	resolveInvert: () => resolveInvert,
	resolveSaturate: () => resolveSaturate,
	resolveSepia: () => resolveSepia
});
// src/utilities/interactivity/caretColor.ts
const resolveCaretColor = ({ utility, config }) => {
	const match = utility.match(/^caret-(.+)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return { properties: { "caret-color": resolved } };
};
// src/utilities/interactivity/index.ts
var interactivity_exports = /* @__PURE__ */ __exportAll({ resolveCaretColor: () => resolveCaretColor });
// src/utilities/sizing/minHeight.ts
const resolveMinHeight = ({ utility, config }) => {
	const match = utility.match(/^min-h-(.+)$/);
	if (!match) return null;
	const resolved = resolveNumber(match[1], { tokens: config.extra.spacing });
	if (!resolved) return null;
	return { properties: { "min-height": resolved } };
};
// src/utilities/sizing/minWidth.ts
const resolveMinWidthValue = (utility, config) => {
	const match = utility.match(/^min-w-(.+)$/);
	if (!match) return null;
	const [, value] = match;
	const resolved = resolveNumber(value, { tokens: config.extra.spacing });
	if (resolved) return resolved;
	if (Object.hasOwn(config.container, value)) return `var(--container-${value})`;
	return null;
};
const resolveMinWidth = ({ utility, config }) => {
	const value = resolveMinWidthValue(utility, config);
	if (!value) return null;
	return { properties: { "min-width": value } };
};
// src/utilities/sizing/index.ts
var sizing_exports = /* @__PURE__ */ __exportAll({
	resolveMinHeight: () => resolveMinHeight,
	resolveMinWidth: () => resolveMinWidth
});
// src/utilities/spacing/borderSpacing.ts
const BORDER_SPACING_PROPERTY_MAP = {
	"border-spacing": ["--tw-border-spacing-x", "--tw-border-spacing-y"],
	"border-spacing-x": ["--tw-border-spacing-x"],
	"border-spacing-y": ["--tw-border-spacing-y"]
};
const resolveBorderSpacing = ({ utility, config }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: BORDER_SPACING_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, { tokens: config.extra.spacing })
	});
	return properties ? { properties: {
		...properties,
		"border-spacing": "var(--tw-border-spacing-x) var(--tw-border-spacing-y)"
	} } : null;
};
// src/utilities/spacing/margin.ts
const MARGIN_PROPERTY_MAP = {
	m: ["margin"],
	mx: ["margin-left", "margin-right"],
	my: ["margin-top", "margin-bottom"],
	mt: ["margin-top"],
	mr: ["margin-right"],
	mb: ["margin-bottom"],
	ml: ["margin-left"]
};
const resolveMargin = ({ utility, config }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: MARGIN_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, { tokens: config.extra.spacing }),
		allowNegative: true
	});
	return properties ? { properties } : null;
};
const resolveSpace = ({ utility, config }) => {
	const match = utility.match(/^(-?)space-(x|y)-(.+)$/);
	if (!match) return null;
	const [, negative, axis, value] = match;
	const reverseVar = getTailwindVariable(`space-${axis}`);
	if (!reverseVar) return null;
	if (value === "reverse" && !negative) return wrapChild("& > :not(:last-child)", { [reverseVar]: "1" });
	const resolved = resolveNumber(`${negative}${value}`, { tokens: config.extra.spacing });
	if (!resolved) return null;
	const [start, end] = MARGIN_PROPERTY_MAP[`m${axis}`];
	return wrapChild("& > :not(:last-child)", {
		[reverseVar]: "0",
		[start]: `calc(${resolved} * var(${reverseVar}))`,
		[end]: `calc(${resolved} * calc(1 - var(${reverseVar})))`
	});
};
// src/utilities/spacing/padding.ts
const PADDING_PROPERTY_MAP = {
	p: ["padding"],
	px: ["padding-left", "padding-right"],
	py: ["padding-top", "padding-bottom"],
	pt: ["padding-top"],
	pr: ["padding-right"],
	pb: ["padding-bottom"],
	pl: ["padding-left"]
};
const resolvePadding = ({ utility, config }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: PADDING_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, { tokens: config.extra.spacing })
	});
	return properties ? { properties } : null;
};
// src/utilities/spacing/index.ts
var spacing_exports = /* @__PURE__ */ __exportAll({
	resolveBorderSpacing: () => resolveBorderSpacing,
	resolveMargin: () => resolveMargin,
	resolvePadding: () => resolvePadding,
	resolveSpace: () => resolveSpace
});
// src/utilities/transforms/rotate.ts
const resolveRotateValue = (utility) => {
	if (utility === "rotate-none") return "initial";
	const match = utility.match(/^(-?)rotate-(.*)$/);
	if (!match) return null;
	const [, negative, value] = match;
	const resolved = resolveNumber(`${negative}${value}`, {
		px: false,
		spacing: false,
		unit: "deg"
	});
	return resolved && `rotate(${resolved})`;
};
const resolveRotate = ({ utility }) => {
	const value = resolveRotateValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-rotate": value,
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} };
};
// src/utilities/transforms/scale.ts
const SCALE_PROPERTY_MAP = {
	scale: ["--tw-scale-x", "--tw-scale-y"],
	"scale-x": ["--tw-scale-x"],
	"scale-y": ["--tw-scale-y"]
};
const resolveScale = ({ utility }) => {
	if (utility === "scale-none") return { properties: {
		"--tw-scale-x": "",
		"--tw-scale-y": "",
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} };
	const properties = resolveSidedProperty({
		utility,
		sideMap: SCALE_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, {
			px: false,
			spacing: false,
			unit: " / 100"
		}),
		allowNegative: true,
		formatProperty: (prop, value) => prop === "--tw-scale-x" ? `scaleX(calc(${value}))` : `scaleY(calc(${value}))`
	});
	return properties ? { properties: {
		...properties,
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} } : null;
};
// src/utilities/transforms/skew.ts
const SKEW_PROPERTY_MAP = {
	skew: ["--tw-skew-x", "--tw-skew-y"],
	"skew-x": ["--tw-skew-x"],
	"skew-y": ["--tw-skew-y"]
};
const resolveSkew = ({ utility }) => {
	const properties = resolveSidedProperty({
		utility,
		sideMap: SKEW_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, {
			px: false,
			spacing: false,
			unit: "deg"
		}),
		allowNegative: true,
		formatProperty: (prop, value) => prop === "--tw-skew-x" ? `skewX(${value})` : `skewY(${value})`
	});
	return properties ? { properties: {
		...properties,
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} } : null;
};
// src/utilities/transforms/transform.ts
const resolveTransformValue = (utility) => {
	if (utility === "transform-none") return "none";
	if (utility === "transform" || utility === "transform-cpu" || utility === "transform-gpu") return "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)";
	const match = utility.match(/^transform-(.*)$/);
	if (!match) return null;
	return resolveToken({ value: match[1] });
};
const resolveTransform = ({ utility }) => {
	const value = resolveTransformValue(utility);
	if (!value) return null;
	return { properties: { transform: value } };
};
// src/utilities/transforms/transformOrigin.ts
const POSITION_MAP = {
	top: "top",
	right: "right",
	bottom: "bottom",
	left: "left",
	center: "center",
	"top-left": "top left",
	"top-right": "top right",
	"bottom-left": "bottom left",
	"bottom-right": "bottom right"
};
const resolveTransformOriginValue = (utility) => {
	const match = utility.match(/^origin-(.*)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: POSITION_MAP,
		formatVar: (v) => POSITION_MAP[v]
	});
};
const resolveTransformOrigin = ({ utility }) => {
	const value = resolveTransformOriginValue(utility);
	if (!value) return null;
	return { properties: { "transform-origin": value } };
};
// src/utilities/transforms/translate.ts
const TRANSLATE_PROPERTY_MAP = {
	translate: ["--tw-translate-x", "--tw-translate-y"],
	"translate-x": ["--tw-translate-x"],
	"translate-y": ["--tw-translate-y"]
};
const resolveTranslate = ({ utility, config }) => {
	if (utility === "translate-none") return { properties: {
		"--tw-translate-x": "",
		"--tw-translate-y": "",
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} };
	const properties = resolveSidedProperty({
		utility,
		sideMap: TRANSLATE_PROPERTY_MAP,
		resolveValue: (v) => resolveNumber(v, { tokens: config.extra.spacing }),
		allowNegative: true,
		formatProperty: (prop, value) => prop === "--tw-translate-x" ? `translateX(${value})` : `translateY(${value})`
	});
	return properties ? { properties: {
		...properties,
		transform: "var(--tw-translate-x,) var(--tw-translate-y,) var(--tw-scale-x,) var(--tw-scale-y,) var(--tw-rotate,) var(--tw-skew-x,) var(--tw-skew-y,)"
	} } : null;
};
// src/utilities/transforms/index.ts
var transforms_exports = /* @__PURE__ */ __exportAll({
	resolveRotate: () => resolveRotate,
	resolveScale: () => resolveScale,
	resolveSkew: () => resolveSkew,
	resolveTransform: () => resolveTransform,
	resolveTransformOrigin: () => resolveTransformOrigin,
	resolveTranslate: () => resolveTranslate
});
// src/utilities/transitions-animations/animation.ts
const resolveAnimationValue = (utility, config) => {
	if (utility === "animate-none") return "none";
	const match = utility.match(/^animate-(.*)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config.animate,
		formatVar: (v) => `var(--animate-${v})`
	});
};
const resolveAnimation = ({ utility, config }) => {
	const value = resolveAnimationValue(utility, config);
	if (!value) return null;
	return { properties: { animation: value } };
};
// src/utilities/transitions-animations/transitionBehavior.ts
const BEHAVIOR_MAP = {
	normal: "normal",
	discrete: "allow-discrete"
};
const resolveTransitionBehavior = ({ utility }) => {
	const match = utility.match(/^transition-(.*)$/);
	if (!match) return null;
	const [, value] = match;
	if (Object.hasOwn(BEHAVIOR_MAP, value)) return { properties: { "transition-behavior": BEHAVIOR_MAP[value] } };
	return null;
};
// src/utilities/transitions-animations/transitionDelay.ts
const resolveTransitionDelayValue = (utility) => {
	const match = utility.match(/^delay-(.*)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		spacing: false,
		px: false,
		unit: "ms"
	});
};
const resolveTransitionDelay = ({ utility }) => {
	const value = resolveTransitionDelayValue(utility);
	if (!value) return null;
	return { properties: { "transition-delay": value } };
};
// src/utilities/transitions-animations/transitionDuration.ts
const resolveTransitionDurationValue = (utility) => {
	if (utility === "duration-initial") return "initial";
	const match = utility.match(/^duration-(.*)$/);
	if (!match) return null;
	return resolveNumber(match[1], {
		spacing: false,
		px: false,
		unit: "ms"
	});
};
const resolveTransitionDuration = ({ utility }) => {
	const value = resolveTransitionDurationValue(utility);
	if (!value) return null;
	return { properties: {
		"--tw-duration": value,
		...value === "initial" ? {} : { "transition-duration": value }
	} };
};
// src/utilities/transitions-animations/transitionProperty.ts
const PROPERTY_MAP = {
	all: "all",
	colors: "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to",
	opacity: "opacity",
	shadow: "box-shadow",
	transform: "transform, translate, scale, rotate",
	none: "none"
};
const resolveTransitionPropertyValue = (utility) => {
	if (utility === "transition") return "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --tw-gradient-from, --tw-gradient-via, --tw-gradient-to, opacity, box-shadow, transform, translate, scale, rotate, filter, -webkit-backdrop-filter, backdrop-filter, display, content-visibility, overlay, pointer-events";
	const match = utility.match(/^transition-(.*)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: PROPERTY_MAP,
		formatVar: (v) => PROPERTY_MAP[v]
	});
};
const resolveTransitionProperty = ({ utility }) => {
	const value = resolveTransitionPropertyValue(utility);
	if (!value) return null;
	if (value === "none") return { properties: { "transition-property": value } };
	return { properties: {
		"transition-property": value,
		"transition-timing-function": "var(--tw-ease, var(--default-transition-timing-function))",
		"transition-duration": "var(--tw-duration, var(--default-transition-duration))"
	} };
};
// src/utilities/transitions-animations/transitionTimingFunction.ts
const resolveTransitionTimingFunctionValue = (utility, config) => {
	if (utility === "ease-linear") return "linear";
	if (utility === "ease-initial") return "initial";
	const match = utility.match(/^ease-(.*)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config.ease,
		formatVar: (v) => `var(--ease-${v})`
	});
};
const resolveTransitionTimingFunction = ({ utility, config }) => {
	const value = resolveTransitionTimingFunctionValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-ease": value,
		...value === "initial" ? {} : { "transition-timing-function": value }
	} };
};
// src/utilities/transitions-animations/index.ts
var transitions_animations_exports = /* @__PURE__ */ __exportAll({
	resolveAnimation: () => resolveAnimation,
	resolveTransitionBehavior: () => resolveTransitionBehavior,
	resolveTransitionDelay: () => resolveTransitionDelay,
	resolveTransitionDuration: () => resolveTransitionDuration,
	resolveTransitionProperty: () => resolveTransitionProperty,
	resolveTransitionTimingFunction: () => resolveTransitionTimingFunction
});
// src/utilities/typography/color.ts
const resolveTextColor = ({ utility, config }) => {
	const match = utility.match(/^text-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return { properties: { color: resolved } };
};
// src/utilities/typography/fontFamily.ts
const resolveFontFamilyValue = (utility, config) => {
	const match = utility.match(/^font-(.*)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config.font,
		formatVar: (v) => `var(--font-${v})`,
		extra: "family-name",
		validator: (v) => !/^\d+$/.test(v)
	});
};
const resolveFontFamily = ({ utility, config }) => {
	const value = resolveFontFamilyValue(utility, config);
	if (!value) return null;
	return { properties: { "font-family": value } };
};
// src/utilities/typography/fontFeatureSettings.ts
const resolveFontFeatureSettingsValue = (utility) => {
	const match = utility.match(/^font-features-(.*)$/);
	if (!match) return null;
	return resolveToken({ value: match[1] });
};
const resolveFontFeatureSettings = ({ utility }) => {
	const value = resolveFontFeatureSettingsValue(utility);
	if (!value) return null;
	return { properties: { "font-feature-settings": value } };
};
// src/utilities/typography/fontSize.ts
const resolveFontSizeValue = (utility, config) => {
	const match = utility.match(/^text-([^/]+)(?:\/(.+))?$/);
	if (!match) return null;
	const [, value, explicitLh] = match;
	const resolved = resolveToken({
		value,
		tokenMap: config.text,
		formatVar: (v) => `var(--text-${v})`,
		extra: "length"
	});
	if (!resolved) return null;
	return [resolved, explicitLh ? resolveNumber(explicitLh, { px: false }) : Object.hasOwn(config.text, value) && config.text[value]["line-height"] ? `var(--tw-leading, var(--text-${value}--line-height))` : null];
};
const resolveFontSize = ({ utility, config }) => {
	const value = resolveFontSizeValue(utility, config);
	if (!value) return null;
	return { properties: {
		"font-size": value[0],
		...value[1] ? { "line-height": value[1] } : {}
	} };
};
// src/utilities/typography/fontStretch.ts
const STRETCH_SET = /* @__PURE__ */ new Set([
	"ultra-condensed",
	"extra-condensed",
	"condensed",
	"semi-condensed",
	"normal",
	"semi-expanded",
	"expanded",
	"extra-expanded",
	"ultra-expanded"
]);
const resolveFontStretchValue = (utility) => {
	const match = utility.match(/^font-stretch-(.*)$/);
	if (!match) return null;
	const [, value] = match;
	if (STRETCH_SET.has(value)) return value;
	if (/^\d+%$/.test(value)) return value;
	return resolveToken({ value });
};
const resolveFontStretch = ({ utility }) => {
	const value = resolveFontStretchValue(utility);
	if (!value) return null;
	return { properties: { "font-stretch": value } };
};
// src/utilities/typography/fontStyle.ts
const resolveFontStyle = ({ utility }) => {
	if (utility === "italic") return { properties: { "font-style": "italic" } };
	if (utility === "not-italic") return { properties: { "font-style": "normal" } };
	return null;
};
// src/utilities/typography/fontVariantNumeric.ts
const VARIANT_NUMERIC_MAP = {
	"normal-nums": "normal",
	ordinal: "ordinal",
	"slashed-zero": "slashed-zero",
	"lining-nums": "lining-nums",
	"oldstyle-nums": "oldstyle-nums",
	"proportional-nums": "proportional-nums",
	"tabular-nums": "tabular-nums",
	"diagonal-fractions": "diagonal-fractions",
	"stacked-fractions": "stacked-fractions"
};
const resolveFontVariantNumericValue = (utility) => {
	if (!Object.hasOwn(VARIANT_NUMERIC_MAP, utility)) return null;
	const value = VARIANT_NUMERIC_MAP[utility];
	const variable = getTailwindVariable(utility);
	if (variable) return ["var(--tw-ordinal,) var(--tw-slashed-zero,) var(--tw-numeric-figure,) var(--tw-numeric-spacing,) var(--tw-numeric-fraction,)", variable];
	return [value, null];
};
const resolveFontVariantNumeric = ({ utility }) => {
	const value = resolveFontVariantNumericValue(utility);
	if (!value) return null;
	return { properties: {
		"font-variant-numeric": value[0],
		...value[1] ? { [`${value[1]}`]: utility } : {}
	} };
};
// src/utilities/typography/fontWeight.ts
const resolveFontWeightValue = (utility, config) => {
	const match = utility.match(/^font-(.+)$/);
	if (!match) return null;
	return resolveToken({
		value: match[1],
		tokenMap: config["font-weight"],
		formatVar: (v) => `var(--font-weight-${v})`
	});
};
const resolveFontWeight = ({ utility, config }) => {
	const value = resolveFontWeightValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-font-weight": value,
		"font-weight": value
	} };
};
// src/utilities/typography/letterSpacing.ts
const resolveLetterSpacingValue = (utility, config) => {
	const match = utility.match(/^(-?)tracking-(.*)$/);
	if (!match) return null;
	const [, negative, value] = match;
	const resolved = resolveToken({
		value,
		tokenMap: config.tracking,
		formatVar: (v) => `var(--tracking-${v})`
	});
	return resolved && negative ? `calc(${resolved} * -1)` : resolved;
};
const resolveLetterSpacing = ({ utility, config }) => {
	const value = resolveLetterSpacingValue(utility, config);
	if (!value) return null;
	return { properties: { "letter-spacing": value } };
};
// src/utilities/typography/lineHeight.ts
const resolveLineHeightValue = (utility, config) => {
	if (utility === "leading-none") return "1";
	const match = utility.match(/^leading-(.*)$/);
	if (!match) return null;
	const [, value] = match;
	if (Object.hasOwn(config.leading, value)) return `var(--leading-${value})`;
	return resolveNumber(value, { tokens: config.extra.spacing });
};
const resolveLineHeight = ({ utility, config }) => {
	const value = resolveLineHeightValue(utility, config);
	if (!value) return null;
	return { properties: {
		"--tw-leading": value,
		"line-height": value
	} };
};
// src/utilities/typography/textDecorationColor.ts
const resolveTextDecorationColor = ({ utility, config }) => {
	const match = utility.match(/^decoration-(.*)$/);
	if (!match) return null;
	const resolved = resolveColor(match[1], config);
	if (!resolved) return null;
	return { properties: { "text-decoration-color": resolved } };
};
// src/utilities/typography/textDecorationLine.ts
const DECORATION_LINE_MAP = {
	"no-underline": "none",
	underline: "underline",
	"line-through": "line-through",
	overline: "overline"
};
const resolveTextDecorationLine = ({ utility }) => {
	if (Object.hasOwn(DECORATION_LINE_MAP, utility)) return { properties: { "text-decoration-line": DECORATION_LINE_MAP[utility] } };
	return null;
};
// src/utilities/typography/textDecorationStyle.ts
const DECORATION_STYLE_SET = /* @__PURE__ */ new Set([
	"solid",
	"double",
	"dotted",
	"dashed",
	"wavy"
]);
const resolveTextDecorationStyle = ({ utility }) => {
	const match = utility.match(/^decoration-(.*)$/);
	if (!match) return null;
	const [, value] = match;
	if (DECORATION_STYLE_SET.has(value)) return { properties: { "text-decoration-style": value } };
	return null;
};
// src/utilities/typography/textTransform.ts
const TRANSFORM_MAP = {
	"normal-case": "none",
	uppercase: "uppercase",
	lowercase: "lowercase",
	capitalize: "capitalize"
};
const resolveTextTransform = ({ utility }) => {
	if (Object.hasOwn(TRANSFORM_MAP, utility)) return { properties: { "text-transform": TRANSFORM_MAP[utility] } };
	return null;
};
// src/utilities/typography/index.ts
var typography_exports = /* @__PURE__ */ __exportAll({
	resolveFontFamily: () => resolveFontFamily,
	resolveFontFeatureSettings: () => resolveFontFeatureSettings,
	resolveFontSize: () => resolveFontSize,
	resolveFontStretch: () => resolveFontStretch,
	resolveFontStyle: () => resolveFontStyle,
	resolveFontVariantNumeric: () => resolveFontVariantNumeric,
	resolveFontWeight: () => resolveFontWeight,
	resolveLetterSpacing: () => resolveLetterSpacing,
	resolveLineHeight: () => resolveLineHeight,
	resolveTextColor: () => resolveTextColor,
	resolveTextDecorationColor: () => resolveTextDecorationColor,
	resolveTextDecorationLine: () => resolveTextDecorationLine,
	resolveTextDecorationStyle: () => resolveTextDecorationStyle,
	resolveTextTransform: () => resolveTextTransform
});
// src/compiler/utility.ts
const resolveUtility = (utility, config) => {
	const resolvers = [
		...Object.values(spacing_exports),
		...Object.values(sizing_exports),
		...Object.values(backgrounds_exports),
		...Object.values(typography_exports),
		...Object.values(interactivity_exports),
		...Object.values(borders_exports),
		...Object.values(effects_exports),
		...Object.values(filters_exports),
		...Object.values(transforms_exports),
		...Object.values(transitions_animations_exports)
	];
	for (const resolver of resolvers) {
		const result = resolver({
			utility,
			config
		});
		if (result) return result;
	}
	return null;
};
// src/compiler/rule.ts
const wrapChild = (selector, properties) => ({
	properties: {},
	children: [{
		selector,
		properties
	}]
});
/**
* Generates a {@link StyleRule} from a parsed class.
*/
const generateRule = (parsed, config) => {
	const resolved = resolveUtility(parsed.utility, config);
	if (!resolved) return null;
	const base = Array.isArray(resolved) ? resolved[0] : resolved;
	const children = base.children ?? [];
	const topSelector = `.${escapeClass(parsed.raw)}`;
	if (parsed.variants.length === 0) return {
		...base,
		selector: topSelector,
		children
	};
	return {
		selector: topSelector,
		properties: {},
		children: [parsed.variants.reduceRight((child, v) => {
			if (isMediaVariant(v)) return {
				selector: v.query ?? void 0,
				properties: {},
				children: [child]
			};
			if (isPseudoVariant(v)) return {
				selector: `&:${v.value}`,
				properties: {},
				children: [child]
			};
			if (isArbitraryVariant(v)) return {
				selector: parseArbitrary(v.value) ?? void 0,
				properties: {},
				children: [child]
			};
			if (isSelectorVariant(v)) return {
				selector: v.value === "*" ? "& > *" : "& *",
				properties: {},
				children: [child]
			};
			throw new Error(`Unhandled variant kind: ${v.kind}`);
		}, base)]
	};
};
// src/compiler/serialize.ts
const serializeProperties = (properties, padding) => {
	const indent = "  ".repeat(padding);
	return Object.entries(properties).map(([prop, value]) => `${indent}${prop}: ${value};`).join("\n");
};
const serializeRule = (rule, padding = 0) => {
	const indent = "  ".repeat(padding);
	const blocks = [];
	const hasSelector = !!rule.selector;
	if (hasSelector) blocks.push(`${indent}${rule.selector} {`);
	if (Object.keys(rule.properties).length) blocks.push(serializeProperties(rule.properties, hasSelector ? padding + 1 : padding));
	if (rule.children) for (const child of rule.children) blocks.push(serializeRule(child, hasSelector ? padding + 1 : padding));
	if (hasSelector) blocks.push(`${indent}}`);
	return blocks.join("\n");
};
// src/compiler/compile.ts
const compileClass = (cls, config) => {
	try {
		const parsed = parseClass(cls);
		return generateRule(parsed, config);
	} catch {
		return null;
	}
};
const compileCSS = (cls, config) => {
	const rule = compileClass(cls, config);
	return rule ? serializeRule(rule) : "";
};
const compile = (classes, config) => Object.fromEntries(classes.map((cls) => [cls, compileCSS(cls, config)]).filter(([, css]) => css));
// src/config/defaults.ts
const defaults = {
	animate: {
		spin: "spin 1s linear infinite",
		ping: "ping 1s cubic-bezier(0, 0, 0.2, 1) infinite",
		pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite"
	},
	blur: {
		xs: "4px",
		sm: "8px",
		md: "12px",
		lg: "16px",
		xl: "24px",
		"2xl": "40px",
		"3xl": "64px"
	},
	color: {
		black: "oklch(0% 0 0)",
		white: "oklch(100% 0 0)",
		"red-50": "oklch(97.1% 0.013 17.38)",
		"red-100": "oklch(93.6% 0.032 17.717)",
		"red-200": "oklch(88.5% 0.062 18.334)",
		"red-300": "oklch(80.8% 0.114 19.571)",
		"red-400": "oklch(70.4% 0.191 22.216)",
		"red-500": "oklch(63.7% 0.237 25.331)",
		"red-600": "oklch(57.7% 0.245 27.325)",
		"red-700": "oklch(50.5% 0.213 27.518)",
		"red-800": "oklch(44.4% 0.177 26.899)",
		"red-900": "oklch(39.6% 0.141 25.723)",
		"red-950": "oklch(25.8% 0.092 26.042)",
		"orange-50": "oklch(98% 0.016 73.684)",
		"orange-100": "oklch(95.4% 0.038 75.164)",
		"orange-200": "oklch(90.1% 0.076 70.697)",
		"orange-300": "oklch(83.7% 0.128 66.29)",
		"orange-400": "oklch(75% 0.183 55.934)",
		"orange-500": "oklch(70.5% 0.213 47.604)",
		"orange-600": "oklch(64.6% 0.222 41.116)",
		"orange-700": "oklch(55.3% 0.195 38.402)",
		"orange-800": "oklch(47% 0.157 37.304)",
		"orange-900": "oklch(40.8% 0.123 38.172)",
		"orange-950": "oklch(26.6% 0.079 36.259)",
		"amber-50": "oklch(98.7% 0.022 95.277)",
		"amber-100": "oklch(96.2% 0.059 95.617)",
		"amber-200": "oklch(92.4% 0.12 95.746)",
		"amber-300": "oklch(87.9% 0.169 91.605)",
		"amber-400": "oklch(82.8% 0.189 84.429)",
		"amber-500": "oklch(76.9% 0.188 70.08)",
		"amber-600": "oklch(66.6% 0.179 58.318)",
		"amber-700": "oklch(55.5% 0.163 48.998)",
		"amber-800": "oklch(47.3% 0.137 46.201)",
		"amber-900": "oklch(41.4% 0.112 45.904)",
		"amber-950": "oklch(27.9% 0.077 45.635)",
		"yellow-50": "oklch(98.7% 0.026 102.212)",
		"yellow-100": "oklch(97.3% 0.071 103.193)",
		"yellow-200": "oklch(94.5% 0.129 101.54)",
		"yellow-300": "oklch(90.5% 0.182 98.111)",
		"yellow-400": "oklch(85.2% 0.199 91.936)",
		"yellow-500": "oklch(79.5% 0.184 86.047)",
		"yellow-600": "oklch(68.1% 0.162 75.834)",
		"yellow-700": "oklch(55.4% 0.135 66.442)",
		"yellow-800": "oklch(47.6% 0.114 61.907)",
		"yellow-900": "oklch(42.1% 0.095 57.708)",
		"yellow-950": "oklch(28.6% 0.066 53.813)",
		"lime-50": "oklch(98.6% 0.031 120.757)",
		"lime-100": "oklch(96.7% 0.067 122.328)",
		"lime-200": "oklch(93.8% 0.127 124.321)",
		"lime-300": "oklch(89.7% 0.196 126.665)",
		"lime-400": "oklch(84.1% 0.238 128.85)",
		"lime-500": "oklch(76.8% 0.233 130.85)",
		"lime-600": "oklch(64.8% 0.2 131.684)",
		"lime-700": "oklch(53.2% 0.157 131.589)",
		"lime-800": "oklch(45.3% 0.124 130.933)",
		"lime-900": "oklch(40.5% 0.101 131.063)",
		"lime-950": "oklch(27.4% 0.072 132.109)",
		"green-50": "oklch(98.2% 0.018 155.826)",
		"green-100": "oklch(96.2% 0.044 156.743)",
		"green-200": "oklch(92.5% 0.084 155.995)",
		"green-300": "oklch(87.1% 0.15 154.449)",
		"green-400": "oklch(79.2% 0.209 151.711)",
		"green-500": "oklch(72.3% 0.219 149.579)",
		"green-600": "oklch(62.7% 0.194 149.214)",
		"green-700": "oklch(52.7% 0.154 150.069)",
		"green-800": "oklch(44.8% 0.119 151.328)",
		"green-900": "oklch(39.3% 0.095 152.535)",
		"green-950": "oklch(26.6% 0.065 152.934)",
		"emerald-50": "oklch(97.9% 0.021 166.113)",
		"emerald-100": "oklch(95% 0.052 163.051)",
		"emerald-200": "oklch(90.5% 0.093 164.15)",
		"emerald-300": "oklch(84.5% 0.143 164.978)",
		"emerald-400": "oklch(76.5% 0.177 163.223)",
		"emerald-500": "oklch(69.6% 0.17 162.48)",
		"emerald-600": "oklch(59.6% 0.145 163.225)",
		"emerald-700": "oklch(50.8% 0.118 165.612)",
		"emerald-800": "oklch(43.2% 0.095 166.913)",
		"emerald-900": "oklch(37.8% 0.077 168.94)",
		"emerald-950": "oklch(26.2% 0.051 172.552)",
		"teal-50": "oklch(98.4% 0.014 180.72)",
		"teal-100": "oklch(95.3% 0.051 180.801)",
		"teal-200": "oklch(91% 0.096 180.426)",
		"teal-300": "oklch(85.5% 0.138 181.071)",
		"teal-400": "oklch(77.7% 0.152 181.912)",
		"teal-500": "oklch(70.4% 0.14 182.503)",
		"teal-600": "oklch(60% 0.118 184.704)",
		"teal-700": "oklch(51.1% 0.096 186.391)",
		"teal-800": "oklch(43.7% 0.078 188.216)",
		"teal-900": "oklch(38.6% 0.063 188.416)",
		"teal-950": "oklch(27.7% 0.046 192.524)",
		"cyan-50": "oklch(98.4% 0.019 200.873)",
		"cyan-100": "oklch(95.6% 0.045 203.388)",
		"cyan-200": "oklch(91.7% 0.08 205.041)",
		"cyan-300": "oklch(86.5% 0.127 207.078)",
		"cyan-400": "oklch(78.9% 0.154 211.53)",
		"cyan-500": "oklch(71.5% 0.143 215.221)",
		"cyan-600": "oklch(60.9% 0.126 221.723)",
		"cyan-700": "oklch(52% 0.105 223.128)",
		"cyan-800": "oklch(45% 0.085 224.283)",
		"cyan-900": "oklch(39.8% 0.07 227.392)",
		"cyan-950": "oklch(30.2% 0.056 229.695)",
		"sky-50": "oklch(97.7% 0.013 236.62)",
		"sky-100": "oklch(95.1% 0.026 236.824)",
		"sky-200": "oklch(90.1% 0.058 230.902)",
		"sky-300": "oklch(82.8% 0.111 230.318)",
		"sky-400": "oklch(74.6% 0.16 232.661)",
		"sky-500": "oklch(68.5% 0.169 237.323)",
		"sky-600": "oklch(58.8% 0.158 241.966)",
		"sky-700": "oklch(50% 0.134 242.749)",
		"sky-800": "oklch(44.3% 0.11 240.79)",
		"sky-900": "oklch(39.1% 0.09 240.876)",
		"sky-950": "oklch(29.3% 0.066 243.157)",
		"blue-50": "oklch(97% 0.014 254.604)",
		"blue-100": "oklch(93.2% 0.032 255.585)",
		"blue-200": "oklch(88.2% 0.059 254.128)",
		"blue-300": "oklch(80.9% 0.105 251.813)",
		"blue-400": "oklch(70.7% 0.165 254.624)",
		"blue-500": "oklch(62.3% 0.214 259.815)",
		"blue-600": "oklch(54.6% 0.245 262.881)",
		"blue-700": "oklch(48.8% 0.243 264.376)",
		"blue-800": "oklch(42.4% 0.199 265.638)",
		"blue-900": "oklch(37.9% 0.146 265.522)",
		"blue-950": "oklch(28.2% 0.091 267.935)",
		"indigo-50": "oklch(96.2% 0.018 272.314)",
		"indigo-100": "oklch(93% 0.034 272.788)",
		"indigo-200": "oklch(87% 0.065 274.039)",
		"indigo-300": "oklch(78.5% 0.115 274.713)",
		"indigo-400": "oklch(67.3% 0.182 276.935)",
		"indigo-500": "oklch(58.5% 0.233 277.117)",
		"indigo-600": "oklch(51.1% 0.262 276.966)",
		"indigo-700": "oklch(45.7% 0.24 277.023)",
		"indigo-800": "oklch(39.8% 0.195 277.366)",
		"indigo-900": "oklch(35.9% 0.144 278.697)",
		"indigo-950": "oklch(25.7% 0.09 281.288)",
		"violet-50": "oklch(96.9% 0.016 293.756)",
		"violet-100": "oklch(94.3% 0.029 294.588)",
		"violet-200": "oklch(89.4% 0.057 293.283)",
		"violet-300": "oklch(81.1% 0.111 293.571)",
		"violet-400": "oklch(70.2% 0.183 293.541)",
		"violet-500": "oklch(60.6% 0.25 292.717)",
		"violet-600": "oklch(54.1% 0.281 293.009)",
		"violet-700": "oklch(49.1% 0.27 292.581)",
		"violet-800": "oklch(43.2% 0.232 292.759)",
		"violet-900": "oklch(38% 0.189 293.745)",
		"violet-950": "oklch(28.3% 0.141 291.089)",
		"purple-50": "oklch(97.7% 0.014 308.299)",
		"purple-100": "oklch(94.6% 0.033 307.174)",
		"purple-200": "oklch(90.2% 0.063 306.703)",
		"purple-300": "oklch(82.7% 0.119 306.383)",
		"purple-400": "oklch(71.4% 0.203 305.504)",
		"purple-500": "oklch(62.7% 0.265 303.9)",
		"purple-600": "oklch(55.8% 0.288 302.321)",
		"purple-700": "oklch(49.6% 0.265 301.924)",
		"purple-800": "oklch(43.8% 0.218 303.724)",
		"purple-900": "oklch(38.1% 0.176 304.987)",
		"purple-950": "oklch(29.1% 0.149 302.717)",
		"fuchsia-50": "oklch(97.7% 0.017 320.058)",
		"fuchsia-100": "oklch(95.2% 0.037 318.852)",
		"fuchsia-200": "oklch(90.3% 0.076 319.62)",
		"fuchsia-300": "oklch(83.3% 0.145 321.434)",
		"fuchsia-400": "oklch(74% 0.238 322.16)",
		"fuchsia-500": "oklch(66.7% 0.295 322.15)",
		"fuchsia-600": "oklch(59.1% 0.293 322.896)",
		"fuchsia-700": "oklch(51.8% 0.253 323.949)",
		"fuchsia-800": "oklch(45.2% 0.211 324.591)",
		"fuchsia-900": "oklch(40.1% 0.17 325.612)",
		"fuchsia-950": "oklch(29.3% 0.136 325.661)",
		"pink-50": "oklch(97.1% 0.014 343.198)",
		"pink-100": "oklch(94.8% 0.028 342.258)",
		"pink-200": "oklch(89.9% 0.061 343.231)",
		"pink-300": "oklch(82.3% 0.12 346.018)",
		"pink-400": "oklch(71.8% 0.202 349.761)",
		"pink-500": "oklch(65.6% 0.241 354.308)",
		"pink-600": "oklch(59.2% 0.249 0.584)",
		"pink-700": "oklch(52.5% 0.223 3.958)",
		"pink-800": "oklch(45.9% 0.187 3.815)",
		"pink-900": "oklch(40.8% 0.153 2.432)",
		"pink-950": "oklch(28.4% 0.109 3.907)",
		"rose-50": "oklch(96.9% 0.015 12.422)",
		"rose-100": "oklch(94.1% 0.03 12.58)",
		"rose-200": "oklch(89.2% 0.058 10.001)",
		"rose-300": "oklch(81% 0.117 11.638)",
		"rose-400": "oklch(71.2% 0.194 13.428)",
		"rose-500": "oklch(64.5% 0.246 16.439)",
		"rose-600": "oklch(58.6% 0.253 17.585)",
		"rose-700": "oklch(51.4% 0.222 16.935)",
		"rose-800": "oklch(45.5% 0.188 13.697)",
		"rose-900": "oklch(41% 0.159 10.272)",
		"rose-950": "oklch(27.1% 0.105 12.094)",
		"slate-50": "oklch(98.4% 0.003 247.858)",
		"slate-100": "oklch(96.8% 0.007 247.896)",
		"slate-200": "oklch(92.9% 0.013 255.508)",
		"slate-300": "oklch(86.9% 0.022 252.894)",
		"slate-400": "oklch(70.4% 0.04 256.788)",
		"slate-500": "oklch(55.4% 0.046 257.417)",
		"slate-600": "oklch(44.6% 0.043 257.281)",
		"slate-700": "oklch(37.2% 0.044 257.287)",
		"slate-800": "oklch(27.9% 0.041 260.031)",
		"slate-900": "oklch(20.8% 0.042 265.755)",
		"slate-950": "oklch(12.9% 0.042 264.695)",
		"gray-50": "oklch(98.5% 0.002 247.839)",
		"gray-100": "oklch(96.7% 0.003 264.542)",
		"gray-200": "oklch(92.8% 0.006 264.531)",
		"gray-300": "oklch(87.2% 0.01 258.338)",
		"gray-400": "oklch(70.7% 0.022 261.325)",
		"gray-500": "oklch(55.1% 0.027 264.364)",
		"gray-600": "oklch(44.6% 0.03 256.802)",
		"gray-700": "oklch(37.3% 0.034 259.733)",
		"gray-800": "oklch(27.8% 0.033 256.848)",
		"gray-900": "oklch(21% 0.034 264.665)",
		"gray-950": "oklch(13% 0.028 261.692)",
		"zinc-50": "oklch(98.5% 0 0)",
		"zinc-100": "oklch(96.7% 0.001 286.375)",
		"zinc-200": "oklch(92% 0.004 286.32)",
		"zinc-300": "oklch(87.1% 0.006 286.286)",
		"zinc-400": "oklch(70.5% 0.015 286.067)",
		"zinc-500": "oklch(55.2% 0.016 285.938)",
		"zinc-600": "oklch(44.2% 0.017 285.786)",
		"zinc-700": "oklch(37% 0.013 285.805)",
		"zinc-800": "oklch(27.4% 0.006 286.033)",
		"zinc-900": "oklch(21% 0.006 285.885)",
		"zinc-950": "oklch(14.1% 0.005 285.823)",
		"neutral-50": "oklch(98.5% 0 0)",
		"neutral-100": "oklch(97% 0 0)",
		"neutral-200": "oklch(92.2% 0 0)",
		"neutral-300": "oklch(87% 0 0)",
		"neutral-400": "oklch(70.8% 0 0)",
		"neutral-500": "oklch(55.6% 0 0)",
		"neutral-600": "oklch(43.9% 0 0)",
		"neutral-700": "oklch(37.1% 0 0)",
		"neutral-800": "oklch(26.9% 0 0)",
		"neutral-900": "oklch(20.5% 0 0)",
		"neutral-950": "oklch(14.5% 0 0)",
		"stone-50": "oklch(98.5% 0.001 106.423)",
		"stone-100": "oklch(97% 0.001 106.424)",
		"stone-200": "oklch(92.3% 0.003 48.717)",
		"stone-300": "oklch(86.9% 0.005 56.366)",
		"stone-400": "oklch(70.9% 0.01 56.259)",
		"stone-500": "oklch(55.3% 0.013 58.071)",
		"stone-600": "oklch(44.4% 0.011 73.639)",
		"stone-700": "oklch(37.4% 0.01 67.558)",
		"stone-800": "oklch(26.8% 0.007 34.298)",
		"stone-900": "oklch(21.6% 0.006 56.043)",
		"stone-950": "oklch(14.7% 0.004 49.25)",
		"mauve-50": "oklch(98.5% 0 0)",
		"mauve-100": "oklch(96% 0.003 325.6)",
		"mauve-200": "oklch(92.2% 0.005 325.62)",
		"mauve-300": "oklch(86.5% 0.012 325.68)",
		"mauve-400": "oklch(71.1% 0.019 323.02)",
		"mauve-500": "oklch(54.2% 0.034 322.5)",
		"mauve-600": "oklch(43.5% 0.029 321.78)",
		"mauve-700": "oklch(36.4% 0.029 323.89)",
		"mauve-800": "oklch(26.3% 0.024 320.12)",
		"mauve-900": "oklch(21.2% 0.019 322.12)",
		"mauve-950": "oklch(14.5% 0.008 326)",
		"olive-50": "oklch(98.8% 0.003 106.5)",
		"olive-100": "oklch(96.6% 0.005 106.5)",
		"olive-200": "oklch(93% 0.007 106.5)",
		"olive-300": "oklch(88% 0.011 106.6)",
		"olive-400": "oklch(73.7% 0.021 106.9)",
		"olive-500": "oklch(58% 0.031 107.3)",
		"olive-600": "oklch(46.6% 0.025 107.3)",
		"olive-700": "oklch(39.4% 0.023 107.4)",
		"olive-800": "oklch(28.6% 0.016 107.4)",
		"olive-900": "oklch(22.8% 0.013 107.4)",
		"olive-950": "oklch(15.3% 0.006 107.1)",
		"mist-50": "oklch(98.7% 0.002 197.1)",
		"mist-100": "oklch(96.3% 0.002 197.1)",
		"mist-200": "oklch(92.5% 0.005 214.3)",
		"mist-300": "oklch(87.2% 0.007 219.6)",
		"mist-400": "oklch(72.3% 0.014 214.4)",
		"mist-500": "oklch(56% 0.021 213.5)",
		"mist-600": "oklch(45% 0.017 213.2)",
		"mist-700": "oklch(37.8% 0.015 216)",
		"mist-800": "oklch(27.5% 0.011 216.9)",
		"mist-900": "oklch(21.8% 0.008 223.9)",
		"mist-950": "oklch(14.8% 0.004 228.8)",
		"taupe-50": "oklch(98.6% 0.002 67.8)",
		"taupe-100": "oklch(96% 0.002 17.2)",
		"taupe-200": "oklch(92.2% 0.005 34.3)",
		"taupe-300": "oklch(86.8% 0.007 39.5)",
		"taupe-400": "oklch(71.4% 0.014 41.2)",
		"taupe-500": "oklch(54.7% 0.021 43.1)",
		"taupe-600": "oklch(43.8% 0.017 39.3)",
		"taupe-700": "oklch(36.7% 0.016 35.7)",
		"taupe-800": "oklch(26.8% 0.011 36.5)",
		"taupe-900": "oklch(21.4% 0.009 43.1)",
		"taupe-950": "oklch(14.7% 0.004 49.3)"
	},
	container: {
		"3xs": "256px",
		"2xs": "288px",
		xs: "320px",
		sm: "384px",
		md: "448px",
		lg: "512px",
		xl: "576px",
		"2xl": "672px",
		"3xl": "768px",
		"4xl": "896px",
		"5xl": "1024px",
		"6xl": "1152px",
		"7xl": "1280px"
	},
	"drop-shadow": {
		xs: "0 1px 1px rgb(0 0 0 / 0.05)",
		sm: "0 1px 2px rgb(0 0 0 / 0.15)",
		md: "0 3px 3px rgb(0 0 0 / 0.12)",
		lg: "0 4px 4px rgb(0 0 0 / 0.15)",
		xl: "0 9px 7px rgb(0 0 0 / 0.1)",
		"2xl": "0 25px 25px rgb(0 0 0 / 0.15)"
	},
	ease: {
		in: "cubic-bezier(0.4, 0, 1, 1)",
		out: "cubic-bezier(0, 0, 0.2, 1)",
		"in-out": "cubic-bezier(0.4, 0, 0.2, 1)"
	},
	font: {
		sans: "ui-sans-serif, system-ui, sans-serif, \"Apple Color Emoji\", \"Segoe UI Emoji\", \"Segoe UI Sysmbol\", \"Noto Color Emoji\"",
		serif: "ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif",
		mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace"
	},
	"font-weight": {
		thin: "100",
		extralight: "200",
		light: "300",
		normal: "400",
		medium: "500",
		semibold: "600",
		bold: "700",
		extrabold: "800",
		black: "900"
	},
	"inset-shadow": {
		"2xs": "inset 0 1px rgb(0 0 0 / 0.05)",
		xs: "inset 0 1px 1px rgb(0 0 0 / 0.05)",
		sm: "inset 0 2px 4px rgb(0 0 0 / 0.05)"
	},
	leading: {
		tight: "1.25",
		snug: "1.375",
		normal: "1.5",
		relaxed: "1.625",
		loose: "2"
	},
	radius: {
		xs: "0.125rem",
		sm: "0.25rem",
		md: "0.375rem",
		lg: "0.5rem",
		xl: "0.75rem",
		"2xl": "1rem",
		"3xl": "1.5rem",
		"4xl": "2rem"
	},
	shadow: {
		"2xs": "0 1px rgb(0 0 0 / 0.05)",
		xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
		sm: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
		md: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
		lg: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
		xl: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
		"2xl": "0 25px 50px -12px rgb(0 0 0 / 0.25)"
	},
	spacing: "0.25rem",
	text: {
		xs: {
			value: "0.75rem",
			"line-height": "calc(1 / 0.75)"
		},
		sm: {
			value: "0.875rem",
			"line-height": "calc(1.25 / 0.875)"
		},
		base: {
			value: "1rem",
			"line-height": "calc(1.5 / 1)"
		},
		lg: {
			value: "1.125rem",
			"line-height": "calc(1.75 / 1.125)"
		},
		xl: {
			value: "1.25rem",
			"line-height": "calc(1.75 / 1.25)"
		},
		"2xl": {
			value: "1.5rem",
			"line-height": "calc(2 / 1.5)"
		},
		"3xl": {
			value: "1.875rem",
			"line-height": "calc(2.25 / 1.875)"
		},
		"4xl": {
			value: "2.25rem",
			"line-height": "calc(2.5 / 2.25)"
		},
		"5xl": {
			value: "3rem",
			"line-height": "1"
		},
		"6xl": {
			value: "3.75rem",
			"line-height": "1"
		},
		"7xl": {
			value: "4.5rem",
			"line-height": "1"
		},
		"8xl": {
			value: "6rem",
			"line-height": "1"
		},
		"9xl": {
			value: "8rem",
			"line-height": "1"
		}
	},
	"text-shadow": {
		"2xs": "0px 1px 0px rgb(0 0 0 / 0.15)",
		xs: "0px 1px 1px rgb(0 0 0 / 0.2)",
		sm: "0px 1px 0px rgb(0 0 0 / 0.075), 0px 1px 1px rgb(0 0 0 / 0.075)",
		md: "0px 1px 1px rgb(0 0 0 / 0.1), 0px 1px 2px rgb(0 0 0 / 0.1)",
		lg: "0px 1px 2px rgb(0 0 0 / 0.1), 0px 3px 2px rgb(0 0 0 / 0.1)"
	},
	tracking: {
		tighter: "-0.05em",
		tight: "-0.025em",
		normal: "0em",
		wide: "0.025em",
		wider: "0.05em",
		widest: "0.1em"
	},
	extra: {
		apply: {},
		spacing: {},
		keyframes: {
			spin: [{
				selector: "to",
				declarations: [{
					property: "transform",
					value: "rotate(360deg)"
				}]
			}],
			ping: [{
				selector: "75%, 100%",
				declarations: [{
					property: "transform",
					value: "scale(2)"
				}, {
					property: "opacity",
					value: "0"
				}]
			}],
			pulse: [{
				selector: "50%",
				declarations: [{
					property: "opacity",
					value: "0.5"
				}]
			}]
		}
	}
};
// src/css/extract.ts
const VAR_DECL_RE = /(--[\w-]+)\s*:\s*([^;]+);/g;
const KEYFRAMES_RE = /@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g;
const KEYFRAME_STEP_RE = /([^{}]+)\{([^{}]*)\}/g;
const APPLY_TOKEN_RE = /\}|@apply\s+([^;]+);|@[\w-]+[^{;]*([{;])|([^{}\s][^{}]*)\{/g;
const findBlockEnd = (css, start) => {
	const openBraces = ["{"];
	for (const { 0: brace, index } of css.slice(start).matchAll(/[{}]/g)) {
		if (brace === "{") openBraces.push(brace);
		else openBraces.pop();
		if (openBraces.length === 0) return start + index + 1;
	}
	return css.length;
};
const getThemeBlocks = (css) => {
	const match = /@theme\s*\{/.exec(css);
	if (!match) return [];
	const start = match.index + match[0].length;
	const end = findBlockEnd(css, start);
	return [css.slice(start, end - 1), ...getThemeBlocks(css.slice(end))];
};
const extractThemeVariables = (css) => getThemeBlocks(css).flatMap((body) => [...body.matchAll(VAR_DECL_RE)].map(([, name, value]) => ({
	name,
	value: value.trim()
})));
const parseDeclaration = (declaration) => {
	const [property, ...value] = declaration.split(":");
	return {
		property: property.trim(),
		value: value.join(":").trim()
	};
};
const parseKeyframeSteps = (body) => [...body.matchAll(KEYFRAME_STEP_RE)].map(([, selector, declarations]) => ({
	selector: selector.trim(),
	declarations: declarations.trim().split(";").filter(Boolean).map(parseDeclaration)
}));
const extractKeyframes = (css) => Object.fromEntries(getThemeBlocks(css).flatMap((body) => [...body.matchAll(KEYFRAMES_RE)].map(([, name, steps]) => [name, parseKeyframeSteps(steps)])));
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const normalizeChildKey = (raw) => {
	const selector = raw.trim();
	if (/^[>+~]/.test(selector)) return `& ${selector}`;
	if (selector.startsWith(":")) return `&${selector}`;
	return selector;
};
const extractApplyRules = (rawCss) => {
	const css = stripComments(rawCss);
	const tokenRe = new RegExp(APPLY_TOKEN_RE);
	const root = {
		classes: [],
		children: {}
	};
	const stack = [root];
	while (stack.length > 0) {
		const match = tokenRe.exec(css);
		if (!match) break;
		const [token, classes, atRuleEnd, selector] = match;
		const node = stack[stack.length - 1];
		if (token === "}") {
			stack.pop();
			continue;
		}
		if (classes) {
			node.classes.push(...classes.trim().split(/\s+/));
			continue;
		}
		if (atRuleEnd === "{") {
			tokenRe.lastIndex = findBlockEnd(css, tokenRe.lastIndex);
			continue;
		}
		if (!selector) continue;
		const key = node === root ? selector.trim() : normalizeChildKey(selector);
		node.children[key] ??= {
			classes: [],
			children: {}
		};
		stack.push(node.children[key]);
	}
	return root.children;
};
// src/css/classify.ts
const namespaces = Object.keys(defaults).sort((a, b) => b.length - a.length);
const classifyVariable = (name) => {
	const stripped = name.slice(2);
	for (const namespace of namespaces) {
		if (typeof defaults[namespace] === "string") {
			if (stripped !== namespace) continue;
			return {
				key: namespace,
				kind: "scalar"
			};
		}
		if (!stripped.startsWith(`${namespace}-`)) continue;
		const rest = stripped.slice(namespace.length + 1);
		const compoundMatch = rest.match(/^(.+)--(.+)$/);
		if (compoundMatch) {
			const [, token, modifier] = compoundMatch;
			return {
				key: namespace,
				kind: "modifier",
				token,
				modifier
			};
		}
		return {
			key: namespace,
			kind: "record",
			token: rest
		};
	}
	return null;
};
// src/types/config.ts
const isCompoundValue = (value) => {
	return typeof value === "object" && value !== null;
};
// src/config/merge.ts
const ensureCompoundEntry = (config, key, token) => {
	const bucket = config[key];
	const existing = bucket[token];
	if (isCompoundValue(existing)) return existing;
	const entry = { value: existing };
	bucket[token] = entry;
	return entry;
};
const applyClassified = (config, classified, value) => {
	switch (classified.kind) {
		case "scalar":
			config[classified.key] = value;
			return;
		case "record": {
			const bucket = config[classified.key];
			const existing = bucket[classified.token];
			if (isCompoundValue(existing)) {
				existing.value = value;
				return;
			}
			bucket[classified.token] = value;
			return;
		}
		case "modifier": {
			const entry = ensureCompoundEntry(config, classified.key, classified.token);
			entry[classified.modifier] = value;
			return;
		}
	}
};
const mergeThemeVariables = (vars, base) => {
	const merged = JSON.parse(JSON.stringify(base));
	for (const { name, value } of vars) {
		const classified = classifyVariable(name);
		if (!classified) continue;
		applyClassified(merged, classified, value);
	}
	return merged;
};
// src/config/resolve.ts
const resolveConfig = (css) => {
	const vars = extractThemeVariables(css);
	const applyRules = extractApplyRules(css);
	const keyframes = extractKeyframes(css);
	const merged = mergeThemeVariables(vars, defaults);
	merged.extra.apply = {
		...merged.extra.apply,
		...applyRules
	};
	merged.extra.keyframes = {
		...merged.extra.keyframes,
		...keyframes
	};
	merged.extra.spacing = Object.fromEntries(vars.filter(({ name }) => name.startsWith("--spacing-")).map(({ name, value }) => [name.slice(10), value]));
	return merged;
};
// src/theme/apply.ts
const compileApplyNode = (selector, node, config) => {
	const rules = node.classes.map((c) => compileClass(c, config)).filter((r) => r !== null);
	const ownProperties = Object.assign({}, ...rules.map((r) => r.properties));
	const inheritedChildren = rules.flatMap((r) => r.children ?? []);
	const nestedChildren = Object.entries(node.children).map(([childSelector, childNode]) => compileApplyNode(childSelector, childNode, config));
	return {
		selector,
		properties: ownProperties,
		children: [...inheritedChildren, ...nestedChildren]
	};
};
const generateApply = (config) => Object.entries(config.extra.apply).map(([selector, node]) => serializeRule(compileApplyNode(selector, node, config))).join("\n");
// src/theme/keyframes.ts
const serializeStep = ({ selector, declarations }) => {
	return `  ${selector} {\n${declarations.map(({ property, value }) => `    ${property}: ${value};`).join("\n")}\n  }`;
};
const generateKeyframes = (config) => Object.entries(config.extra.keyframes).map(([name, steps]) => `@keyframes ${name} {\n${steps.map(serializeStep).join("\n")}\n}`).join("\n");
// src/theme/defaults.ts
const defaultVariables = {
	"transition-duration": "150ms",
	"transition-timing-function": "cubic-bezier(0.4, 0, 0.2, 1)",
	"font-family": "var(--font-sans)",
	"mono-font-family": "var(--font-mono)"
};
const defaultThemeVariables = {
	"border-spacing-x": "0",
	"border-spacing-y": "0",
	"translate-x": "initial",
	"translate-y": "initial",
	"scale-x": "initial",
	"scale-y": "initial",
	rotate: "initial",
	"skew-x": "initial",
	"skew-y": "initial",
	"space-y-reverse": "0",
	"space-x-reverse": "0",
	"divide-x-reverse": "0",
	"border-style": "solid",
	"divide-y-reverse": "0",
	"gradient-position": "initial",
	"gradient-from": "#0000",
	"gradient-via": "#0000",
	"gradient-to": "#0000",
	"gradient-stops": "initial",
	"gradient-via-stops": "initial",
	"gradient-from-position": "0%",
	"gradient-via-position": "50%",
	"gradient-to-position": "100%",
	leading: "initial",
	"font-weight": "initial",
	tracking: "initial",
	ordinal: "initial",
	"slashed-zero": "initial",
	"numeric-figure": "initial",
	"numeric-spacing": "initial",
	"numeric-fraction": "initial",
	shadow: "0 0 #0000",
	"shadow-color": "initial",
	"shadow-alpha": "100%",
	"inset-shadow": "0 0 #0000",
	"inset-shadow-color": "initial",
	"inset-shadow-alpha": "100%",
	"ring-color": "initial",
	"ring-shadow": "0 0 #0000",
	"inset-ring-color": "initial",
	"inset-ring-shadow": "0 0 #0000",
	"ring-inset": "initial",
	"ring-offset-width": "0px",
	"ring-offset-color": "#fff",
	"ring-offset-shadow": "0 0 #0000",
	"outline-style": "solid",
	blur: "initial",
	"backdrop-blur": "initial",
	"backdrop-brightness": "initial",
	"backdrop-contrast": "initial",
	"backdrop-grayscale": "initial",
	"backdrop-hue-rotate": "initial",
	"backdrop-invert": "initial",
	"backdrop-opacity": "initial",
	"backdrop-saturate": "initial",
	"backdrop-sepia": "initial",
	brightness: "initial",
	contrast: "initial",
	grayscale: "initial",
	"hue-rotate": "initial",
	invert: "initial",
	opacity: "initial",
	saturate: "initial",
	sepia: "initial",
	"drop-shadow": "initial",
	"drop-shadow-color": "initial",
	"drop-shadow-alpha": "100%",
	"drop-shadow-size": "initial",
	duration: "initial",
	ease: "initial",
	"text-shadow-color": "initial",
	"text-shadow-alpha": "100%"
};
// src/theme/variables.ts
const serializeToken = (name, token) => {
	if (!isCompoundValue(token)) return [`--${name}: ${token};`];
	const { value, ...modifiers } = token;
	return [...value === void 0 ? [] : [`--${name}: ${value};`], ...Object.entries(modifiers).map(([modifier, val]) => `--${name}--${modifier}: ${val};`)];
};
const generateVariables = (config) => {
	const variables = Object.entries(config).flatMap(([key, values]) => {
		if (key === "extra") return [];
		if (typeof values === "string") return [`--${key}: ${values};`];
		return Object.entries(values).flatMap(([name, token]) => serializeToken(`${key}-${name}`, token));
	});
	const spacing = Object.entries(config.extra.spacing).map(([name, value]) => `--spacing-${name}: ${value};`);
	const defaults = Object.entries(defaultVariables).map(([name, value]) => `--default-${name}: ${value};`);
	return [
		...variables,
		...spacing,
		...defaults
	];
};
// src/theme/root.ts
const generateRoot = (config) => {
	return `:root {\n${generateVariables(config).map((v) => `  ${v}`).join("\n")}\n}\n* {\n${Object.entries(defaultThemeVariables).map(([name, value]) => `  --tw-${name}: ${value};`).join("\n")}\n}`;
};
// src/cache/queue.ts
const queue = /* @__PURE__ */ new Set();
const state = { writing: false };
const enqueue = (classes) => {
	for (const cls of classes) queue.add(cls);
};
const hasQueued = () => queue.size > 0;
const drainQueue = () => {
	const drained = [...queue];
	queue.clear();
	return drained;
};
const isWriting = () => state.writing;
const setWriting = (value) => {
	state.writing = value;
};
// src/cache/read.ts
const readCache = (path, options) => {
	const raw = options.readFile(path);
	if (!raw) return {};
	try {
		return JSON.parse(raw);
	} catch {
		return {};
	}
};
// src/cache/update.ts
const builtExtendCss = /* @__PURE__ */ new Map();
const generateCss = (cache, config) => [
	generateRoot(config),
	generateKeyframes(config),
	generateApply(config),
	...Object.values(cache)
].join("\n");
const updateCache = async (classes, options) => {
	enqueue(classes);
	if (isWriting()) return;
	const jsonPath = options.jsonPath ?? "utilities.json";
	const cssPath = options.cssPath ?? "utilities.css";
	const readExtendCss = () => options.extendPath ? options.readFile(options.extendPath) : null;
	const isStale = (extendCss) => builtExtendCss.get(cssPath) !== extendCss;
	setWriting(true);
	try {
		while (hasQueued() || isStale(readExtendCss())) {
			const pending = drainQueue();
			const extendCss = readExtendCss();
			const stale = isStale(extendCss);
			const cache = readCache(jsonPath, options);
			const toCompile = stale ? [...Object.keys(cache), ...pending] : pending.filter((cls) => !(cls in cache));
			if (toCompile.length === 0 && !stale) continue;
			const config = extendCss ? resolveConfig(extendCss) : defaults;
			for (const cls of toCompile) cache[cls] = "";
			Object.assign(cache, compile(toCompile, config));
			await options.writeFile(cssPath, generateCss(cache, config));
			await options.writeFile(jsonPath, JSON.stringify(cache, null, 2));
			builtExtendCss.set(cssPath, extendCss);
			options.onCacheUpdate?.(cache, config);
		}
	} finally {
		setWriting(false);
	}
};
// src/plugins/base.ts
const createPlugin = (plugin) => ({
	...plugin,
	run: async (classes) => {
		await updateCache(classes, {
			jsonPath: plugin.options?.jsonPath,
			cssPath: plugin.options?.cssPath,
			onCacheUpdate: plugin.options?.onCacheUpdate ?? (() => {}),
			readFile: plugin.readFile,
			extendPath: plugin.options?.extendPath,
			themePath: plugin.options?.themePath,
			writeFile: plugin.writeFile
		});
	}
});
export { compile, createPlugin, updateCache };
