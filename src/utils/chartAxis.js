/**
 * Axis for whole-number counts: about `targetTicks` evenly spaced ticks,
 * and the axis ends exactly on the last tick (no stray "7" after "6").
 *   max 5 -> 0,1,2,3,4,5   max 6 -> 0,2,4,6   max 7 -> 0,2,4,6,8
 */
export function getCountAxis(maxValue, targetTicks = 5) {
  const max = Math.max(1, Math.ceil(maxValue))
  const step = Math.ceil(max / targetTicks)
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  return { domain: [0, top], ticks }
}
