export const escapeClass = (cls: string): string =>
  cls.replace(/[^\w\-\u0080-\uffff]/g, "\\$&");
