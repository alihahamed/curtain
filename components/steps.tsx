'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Steps.
 *
 * The next page comes down over this one in columns, each a moment behind its
 * neighbour, so its edge is a staircase that forms, travels and flattens out.
 * There is nothing between the two pages: the staircase is the edge of the next
 * one, and the last one gives way a little underneath it.
 *
 * Inspired by the transition on ohodesign.ch.
 *
 *   // app/layout.tsx
 *   <StepsTransition>{children}</StepsTransition>
 */
export type StepsOptions = {
  /** How many columns the edge is cut into, 2 to 40. */
  steps: number
  /** The order they fall in: one side first, the middle first, the sides first, or none at all. */
  shape: 'stairs' | 'arch' | 'valley' | 'scatter'
  /** Which side the next page comes from. */
  from: 'top' | 'bottom' | 'left' | 'right'
  /** Seconds each column takes to cross. */
  duration: number
  /** Seconds between the first column setting off and the last. More is a taller staircase. */
  spread: number
  /** How far the two pages give way, as a share of the screen. 0 keeps them still. */
  drift: number
  /** How dark the last page gets, 0 to 1. */
  dim: number
  /** Divides the whole run. Above 1 is faster. */
  speed: number
}

const DEFAULTS: StepsOptions = {
  steps: 12,
  shape: 'stairs',
  from: 'top',
  duration: 0.85,
  spread: 0.35,
  drift: 0.1,
  dim: 0.35,
  speed: 1,
}

const FRAMES = 60
const clamp = (n: number) => Math.min(1, Math.max(0, n))
/** Slow, quick, slow, and the same both ways, so the staircase stands tallest half way over. */
const fall = (p: number) => (p < 0.5 ? 8 * p ** 4 : 1 - (2 - 2 * p) ** 4 / 2)

/** When each column goes, 0 first to 1 last. */
function order(shape: StepsOptions['shape'], n: number) {
  const across = Array.from({ length: n }, (_, i) => i / (n - 1))
  if (shape === 'stairs') return across
  if (shape === 'scatter') return across.map((at) => [at, Math.random()]).sort((a, b) => a[1] - b[1]).map(([at]) => at)
  return across.map((at) => (shape === 'arch' ? Math.abs(at * 2 - 1) : 1 - Math.abs(at * 2 - 1)))
}

export const StepsTransition = createViewTransition<StepsOptions>({
  name: 'steps',
  defaults: DEFAULTS,
  defs: null,
  duration: (o) => (o.duration + o.spread) / o.speed,

  prepare: () => {
    delete document.documentElement.dataset.stepsOpen
  },
  // The next page gets a name of its own, so it can be cut on the screen while it moves underneath the cut.
  swap: () => {
    document.documentElement.dataset.stepsOpen = ''
  },

  ready: (o, seconds) => {
    const n = Math.max(2, Math.min(40, Math.round(o.steps)))
    const turns = order(o.shape, n)
    const whole = o.duration + o.spread
    const upright = o.from === 'top' || o.from === 'bottom'
    const back = o.from === 'bottom' || o.from === 'right'
    /** A point a share of the way along the edge, and a share of the way over the screen. */
    const at = (along: number, over: number) => {
      const a = `${(along * 100).toFixed(3)}%`
      const b = `${((back ? 1 - over : over) * 100).toFixed(3)}%`
      return upright ? `${a} ${b}` : `${b} ${a}`
    }
    const shift = (share: number) => {
      const by = `${((back ? -share : share) * 100).toFixed(3)}%`
      return upright ? `translate(0, ${by})` : `translate(${by}, 0)`
    }

    const cut: Keyframe[] = []
    const next: Keyframe[] = []
    const last: Keyframe[] = []
    for (let i = 0; i <= FRAMES; i++) {
      const offset = i / FRAMES
      const time = offset * whole
      const edge = turns.flatMap((turn, k) => {
        const over = fall(clamp((time - turn * o.spread) / o.duration))
        return [at(k / n, over), at((k + 1) / n, over)]
      })
      const gone = fall(offset)
      cut.push({ offset, clipPath: `polygon(${[at(0, -0.01), ...edge, at(1, -0.01)].join(',')})` })
      // As much larger as it has moved, so no edge of either page is ever dragged into view.
      const pose = (far: number) => `${shift(o.drift * far)} scale(${(1 + 2 * o.drift * Math.abs(far)).toFixed(4)})`
      next.push({ offset, transform: pose(gone - 1) })
      last.push({ offset, transform: pose(gone), filter: `brightness(${(1 - o.dim * gone).toFixed(3)})` })
    }
    const root = document.documentElement
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const
    root.animate(cut, { ...timing, pseudoElement: '::view-transition-group(steps-page)' })
    root.animate(next, { ...timing, pseudoElement: '::view-transition-new(steps-page)' })
    root.animate(last, { ...timing, pseudoElement: '::view-transition-old(root)' })
  },
})
