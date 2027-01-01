/** Experiment-table units, not Liquid Ripple library units (its ambient means a timer). */
export const TIMELINE_WATER = Object.freeze({
  radius: 88,
  strength: 2.5,
  width: 5,
  count: 3,
  duration: 1300,
  ambient: 100,
  palette: "blue",
  bounce: false,
  randomDrops: false,
  mouseRipple: false,
  trigger: "node-hover-only",
} as const);
export function rippleRadii(elapsed: number) {
  return Array.from({ length: TIMELINE_WATER.count }, (_, i) => {
    const t =
      (elapsed - (i * TIMELINE_WATER.duration) / (TIMELINE_WATER.count * 2)) /
      (TIMELINE_WATER.duration *
        (1 - (TIMELINE_WATER.count - 1) / (TIMELINE_WATER.count * 2)));
    return t < 0 || t > 1
      ? null
      : { radius: TIMELINE_WATER.radius * t, opacity: (1 - t) * 0.6 };
  });
}
