'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Swing.
 *
 * The next page swings up over this one on a hinge at one side: its edge lifts
 * at the free end first and comes level as it reaches the top. Both pages lean
 * with it, one tipping out as the other tips in, and settle square.
 *
 * Inspired by the transition on exoape.com.
 *
 *   // app/layout.tsx
 *   <SwingTransition>{children}</SwingTransition>
 */
export type SwingOptions = {
  /** Which side the hinge is on. The other end of the edge goes first. */
  hinge: 'right' | 'left'
  /** How far ahead the free end gets, 0 to 0.4 of the run. 0 lifts the edge level. */
  lead: number
  /** Degrees the pages lean. */
  tilt: number
  /** How much larger the pages are at their furthest, from 1.15. It is what covers the corners as they lean. */
  zoom: number
  /** How dark the last page gets, 0 to 1. */
  dim: number
  /** Seconds it takes. */
  duration: number
  /** Divides the duration. Above 1 is faster. */
  speed: number
}

const DEFAULTS: SwingOptions = {
  hinge: 'right',
  lead: 0.14,
  tilt: 7,
  zoom: 1.3,
  dim: 0.6,
  duration: 1.25,
  speed: 1,
}

const FRAMES = 60
const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** A CSS cubic-bezier as a function, so the edge and both pages can share it. */
const bezier = (x1: number, y1: number, x2: number, y2: number) => (p: number) => {
  const at = (a: number, b: number, m: number) => 3 * (1 - m) ** 2 * m * a + 3 * (1 - m) * m * m * b + m ** 3
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2
    if (at(x1, x2, m) < p) lo = m
    else hi = m
  }
  return p <= 0 ? 0 : p >= 1 ? 1 : at(y1, y2, (lo + hi) / 2)
}
const swing = bezier(0.6, 0, 0.12, 1)

export const SwingTransition = createViewTransition<SwingOptions>({
  name: 'swing',
  defaults: DEFAULTS,
  defs: null,
  duration: (o) => o.duration / o.speed,

  prepare: () => {
    delete document.documentElement.dataset.swingOpen
  },
  // The next page gets a name of its own, so the edge can stay put on the screen while the page leans behind it.
  swap: () => {
    document.documentElement.dataset.swingOpen = ''
  },

  ready: (o, seconds) => {
    const side = o.hinge === 'left' ? -1 : 1
    const lead = Math.min(0.4, Math.max(0, o.lead))
    const y = (over: number) => `${((1 - over) * 102 - 1).toFixed(3)}%`

    // Leaning brings the corners in, further on a tall screen, so there is a least it can be enlarged by.
    const lean = (Math.abs(o.tilt) * Math.PI) / 180
    const zoom = Math.max(1.15, o.zoom, Math.cos(lean) + Math.sin(lean) * Math.max(window.innerHeight / window.innerWidth, window.innerWidth / window.innerHeight) + 0.02)

    const cut: Keyframe[] = []
    const next: Keyframe[] = []
    const last: Keyframe[] = []
    for (let i = 0; i <= FRAMES; i++) {
      const offset = i / FRAMES
      const free = swing(clamp(offset / (1 - lead)))
      const held = swing(clamp((offset - lead) / (1 - lead)))
      const [left, right] = side > 0 ? [free, held] : [held, free]
      const pose = (far: number, way: number) =>
        `translate(0, ${(way * far * 50).toFixed(3)}%) rotate(${(way * side * far * o.tilt).toFixed(3)}deg) scale(${(1 + (zoom - 1) * far).toFixed(4)})`
      cut.push({ offset, clipPath: `polygon(0 ${y(left)}, 100% ${y(right)}, 100% 101%, 0 101%)` })
      // The next page keeps up with the end that leads and the last one with the end that
      // follows, so each always reaches past the edge that cuts it.
      next.push({ offset, transform: pose(1 - free, 1) })
      last.push({ offset, transform: pose(held, -1), filter: `brightness(${(1 - o.dim * held).toFixed(3)})` })
    }
    const root = document.documentElement
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const
    root.animate(cut, { ...timing, pseudoElement: '::view-transition-group(swing-page)' })
    root.animate(next, { ...timing, pseudoElement: '::view-transition-new(swing-page)' })
    root.animate(last, { ...timing, pseudoElement: '::view-transition-old(root)' })
  },
})
