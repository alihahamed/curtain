'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Corner.
 *
 * The next page slides in whole from a bottom corner, a few degrees off square,
 * and straightens as it lands. The one it covers is nudged out of its way and
 * goes dim. It comes from whichever corner is nearer to the link that was
 * clicked, so the page arrives from where you were looking.
 *
 * Inspired by the transition on thelinestudio.com.
 *
 *   // app/layout.tsx
 *   <CornerTransition>{children}</CornerTransition>
 */
export type CornerOptions = {
  /** The corner it comes from. "near" is the one closer to the link. */
  from: 'near' | 'left' | 'right'
  /** Degrees the next page is off square as it sets out. */
  tilt: number
  /** How far the last page is nudged, as a share of the screen's width. */
  nudge: number
  /** How dark the last page gets, 0 to 1. */
  dim: number
  /** Seconds it takes. */
  duration: number
  /** Divides the duration. Above 1 is faster. */
  speed: number
  /** What shows where the last page was. "custom" applies no preset, leaving --corner-ground to you. */
  palette: 'ash' | 'paper' | 'ink' | 'custom'
}

const DEFAULTS: CornerOptions = {
  from: 'near',
  tilt: 5,
  nudge: 0.26,
  dim: 0.45,
  duration: 1.25,
  speed: 1,
  palette: 'ash',
}

const FRAMES = 60
/** Out of the corner quickly and a long way into place, with just enough of a start not to jerk the page being left. */
const arrive = (p: number) => 1 - (1 - p * (0.55 + 0.45 * Math.min(1, p * 5))) ** 2.7

/** Which side it is coming from this time. */
let side = -1

export const CornerTransition = createViewTransition<CornerOptions>({
  name: 'corner',
  defaults: DEFAULTS,
  defs: null,
  duration: (o) => o.duration / o.speed,

  prepare: (o, { link }) => {
    // Each preset is a rule on this, so with "custom" the variable is left to you.
    document.documentElement.dataset.corner = o.palette
    const box = link.getBoundingClientRect()
    const near = box.left + box.width / 2 > window.innerWidth / 2 + 1 ? 1 : -1
    side = o.from === 'near' ? near : o.from === 'right' ? 1 : -1
  },

  ready: (o, seconds) => {
    const next: Keyframe[] = []
    const last: Keyframe[] = []
    // Clear of the corner to begin with, however far it leans and whatever shape the screen is.
    const lean = Math.abs(Math.sin((o.tilt * Math.PI) / 180))
    const clear = 1.02 + (lean * window.innerHeight) / window.innerWidth / 2
    for (let i = 0; i <= FRAMES; i++) {
      const offset = i / FRAMES
      const gone = arrive(offset)
      const left = 1 - gone
      next.push({ offset, transform: `translate(${(side * clear * left * 100).toFixed(3)}%, ${(112 * left).toFixed(3)}%) rotate(${(side * o.tilt * left).toFixed(3)}deg)` })
      last.push({
        offset,
        transform: `translate(${(-side * o.nudge * gone * 100).toFixed(3)}%, ${(3 * gone).toFixed(3)}%) rotate(${(-side * o.tilt * 0.6 * gone).toFixed(3)}deg)`,
        filter: `brightness(${(1 - o.dim * gone).toFixed(3)})`,
      })
    }
    const root = document.documentElement
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const
    root.animate(next, { ...timing, pseudoElement: '::view-transition-new(root)' })
    root.animate(last, { ...timing, pseudoElement: '::view-transition-old(root)' })
  },
})
