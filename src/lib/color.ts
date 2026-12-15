/** Relative luminance (WCAG) of a #RRGGBB colour. */
export function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** White or ink text, whichever reads better on the background. */
export function readableOn(hex: string) {
  const l = luminance(hex);
  return contrast(l, 1) >= contrast(l, luminance("#202438")) ? "#FFFFFF" : "#202438";
}

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v.trim());
