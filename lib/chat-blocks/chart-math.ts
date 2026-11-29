/** Number helpers for the SVG charts. No chart library: the charts are small and drawn by hand. */

/** Rounds a maximum up to 1, 2 or 5 times a power of ten, so axis labels are tidy. */
export function niceMax(value: number): number {
  if (value <= 0) {
    return 1;
  }
  const power = 10 ** Math.floor(Math.log10(value));
  const fraction = value / power;
  const step = [1, 2, 5, 10].find((candidate) => fraction <= candidate) ?? 10;
  return step * power;
}

/** `count + 1` evenly spaced values from `min` to `max`. */
export function ticks(min: number, max: number, count: number): number[] {
  return Array.from({ length: count + 1 }, (_, index) => min + ((max - min) * index) / count);
}

/** Short axis numbers: 1200 becomes 1.2k. */
export function shortNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return `${+(value / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1000) {
    return `${+(value / 1000).toFixed(1)}k`;
  }
  return `${+value.toFixed(2)}`;
}

/** SVG path of one pie slice between two angles (radians, 0 at the top, clockwise). */
export function slicePath(cx: number, cy: number, radius: number, from: number, to: number): string {
  if (to - from >= Math.PI * 2 - 0.0001) {
    return `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`;
  }
  const point = (angle: number) => `${cx + radius * Math.sin(angle)} ${cy - radius * Math.cos(angle)}`;
  const large = to - from > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${point(from)} A ${radius} ${radius} 0 ${large} 1 ${point(to)} Z`;
}
