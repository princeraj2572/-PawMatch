const FAR_ENOUGH = 110
const FAST_ENOUGH = 0.3

/**
 * Which way a released card goes: 1 for like, -1 for pass, 0 to spring back.
 * A quick flick counts even when it is short, and flicking back cancels a long drag.
 *
 * @param x distance dragged, in px
 * @param speed speed of the last movement, in px per ms
 * @param idle time between that movement and the release, in ms
 */
export function swipeDirection(x, speed, idle) {
  const flick = idle < 80 && Math.abs(speed) > FAST_ENOUGH ? Math.sign(speed) : 0
  const side = Math.sign(x)
  if (flick === -side) return 0
  if (Math.abs(x) > FAR_ENOUGH) return side
  return flick && Math.abs(x) > 12 ? side : 0
}

/** How strongly to show the Like or Pass stamp, from -1 to 1. */
export const lean = (x) => Math.max(-1, Math.min(1, x / FAR_ENOUGH))
