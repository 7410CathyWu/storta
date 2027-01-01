/** Mix towards ink until text reaches WCAG 4.5:1 on the actual theme background. */
const rgb = (hex: string) =>
  /^#[0-9a-f]{6}$/i.test(hex)
    ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
    : [34, 48, 58];
const luminance = (c: number[]) =>
  c
    .map((v) => {
      const n = v / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
export function contrast(a: string, b: string) {
  const x = luminance(rgb(a)),
    y = luminance(rgb(b));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function timelineInk(tone: string, background = "#F7FCF8") {
  const a = rgb(tone),
    base = [24, 39, 34];
  for (let n = 0.5; n <= 1.01; n += 0.05) {
    const value =
      "#" +
      a
        .map((v, i) =>
          Math.round(v * (1 - n) + base[i] * n)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (contrast(value, background) >= 4.5) return value;
  }
  return "#182722";
}
