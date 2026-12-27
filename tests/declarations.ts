import { compileCSS } from "../src/compiler/compile";
import { defaults } from "../src/config/defaults";

export const declarations = (cls: string): string => {
  const css = compileCSS(cls, defaults);

  return css
    .slice(css.indexOf("{") + 1, css.lastIndexOf("}"))
    .replace(/\s+/g, " ")
    .trim();
};
