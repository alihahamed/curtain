'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Bands.
 *
 * Stripes of colour drop over the page one behind the other, and the next page
 * is the last of them. Nothing goes blank and nothing is rewound: it is one
 * sweep from the first page to the second.
 *
 * Each edge hangs like cloth. The sag deepens as the stripe gathers speed and
 * comes out of it as it lands. The first stripes snap; each one after is given
 * longer, so by the time the page arrives it is not in a hurry.
 *
 * Inspired by the transition on sweet-tape.com.
 *
 *   // app/layout.tsx
 *   <BandsTransition>{children}</BandsTransition>
 */
export type BandsOptions = {
  /** How many stripes go ahead of the page, 1 to 5. */
  stripes: number
  /** How far the edges hang, as a share of the width they hang across. 0 is straight. */
  sag: number
  /** How much the sag follows the speed, 0 to 1. 0 keeps every edge the same shape. */
  drape: number
  /** Seconds between one stripe setting off and the next. */
  stagger: number
  /** Seconds the first stripe takes to cross. */
  duration: number
  /** Seconds the page takes to cross, last of all. The stripes between are shared out from one to the other. */
  reveal: number
  /** The side they come from. */
  from: 'top' | 'bottom' | 'left' | 'right'
  /** Divides all the times. Above 1 is faster. */
  speed: number
  /** Stripe colours. "custom" applies no preset, leaving --bands-1 to --bands-5 to you. */
  palette: 'orchard' | 'pool' | 'embers' | 'mono' | 'custom'
}

const DEFAULTS: BandsOptions = {
  stripes: 5,
  sag: 0.1,
  drape: 0.5,
  stagger: 0.09,
  duration: 0.875,
  reveal: 1.25,
  from: 'top',
  speed: 1,
  palette: 'orchard',
}

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Ease in and out, as hard as its power. */
const ease = (p: number, n: number) => (p < 0.5 ? 2 ** (n - 1) * p ** n : 1 - (2 - 2 * p) ** n / 2)
/** How fast that is going, 1 at its fastest. */
const pace = (p: number, n: number) => (p < 0.5 ? 2 * p : 2 - 2 * p) ** (n - 1)

const stripesOf = (o: BandsOptions) => clamp(Math.round(o.stripes), 1, 5)
const total = (o: BandsOptions) => {
  const n = stripesOf(o)
  return Math.max(...Array.from({ length: n + 1 }, (_, i) => i * o.stagger + mix(o.duration, o.reveal, i / n)))
}

/** Points along an edge. Enough that its curve is a curve on a wide screen. */
const POINTS = 40

export const BandsTransition = createViewTransition<BandsOptions>({
  name: 'bands',
  defaults: DEFAULTS,
  defs: null,
  duration: (o) => total(o) / o.speed,

  prepare: (o) => {
    // Each preset is a rule on this, so with "custom" the variables are left to you.
    document.documentElement.dataset.bands = o.palette
  },

  paint: (progress, o) => {
    const w = window.innerWidth
    const h = window.innerHeight
    const upright = o.from === 'top' || o.from === 'bottom'
    const flipped = o.from === 'bottom' || o.from === 'right'
    // Worked out as if everything fell from the top, then turned to suit.
    const [across, down] = upright ? [w, h] : [h, w]
    const at = (x: number, y: number): [number, number] => {
      const d = flipped ? down - y : y
      return upright ? [x, d] : [d, x]
    }
    const px = ([x, y]: [number, number]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`

    const n = stripesOf(o)
    const now = progress * total(o)
    const rest = o.sag * across * (1 - o.drape)
    const edges = Array.from({ length: n + 1 }, (_, i) => {
      const share = i / n
      const p = clamp((now - i * o.stagger) / mix(o.duration, o.reveal, share))
      const power = mix(4, 2.6, share)
      return {
        // Where the middle of the edge is, and how far above it the ends are.
        y: (down + rest + 2) * ease(p, power),
        sag: rest + 2 * o.sag * across * o.drape * pace(p, power),
      }
    })

    /** Down one edge, from one side to the other, on the arc of a circle. */
    const line = ({ y, sag }: { y: number; sag: number }) => {
      const r = sag > 0.5 ? (across ** 2 / 4 + sag ** 2) / (2 * sag) : 0
      return Array.from({ length: POINTS + 1 }, (_, i) => {
        const x = (i / POINTS) * across
        return at(x, r ? y - r + Math.sqrt(Math.max(0, r ** 2 - (x - across / 2) ** 2)) : y)
      })
    }

    // The page being left keeps what is below the first edge, and the page
    // arriving has what is above the last. The stripes lie behind both.
    const style = document.documentElement.style
    style.setProperty('--bands-old', `polygon(${[...line(edges[0]), at(across, down + 400), at(0, down + 400)].map(px).join(',')})`)
    style.setProperty('--bands-new', `polygon(${[...line(edges[n]), at(across, -400), at(0, -400)].map(px).join(',')})`)

    // A stripe is everything above its edge: a circle for the arc and a block
    // for the rest. The later ones are painted over the earlier.
    const to = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[o.from]
    const layers = edges.slice(0, n).map(({ y, sag }, i) => {
      const colour = `var(--bands-${i + 1})`
      // The first goes a pixel under the page it is covering, so no light gets in.
      const edge = y + (i ? 0 : 1)
      const block = `linear-gradient(to ${to}, ${colour} ${(edge - sag).toFixed(1)}px, transparent 0)`
      if (sag < 0.5) return block
      const r = (across ** 2 / 4 + sag ** 2) / (2 * sag)
      return `radial-gradient(circle at ${px(at(across / 2, edge - r))}, ${colour} ${(r - 0.4).toFixed(1)}px, transparent ${(r + 0.4).toFixed(1)}px), ${block}`
    })
    style.setProperty('--bands-stripes', layers.reverse().join(', '))
  },
})
