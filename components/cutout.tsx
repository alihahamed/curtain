'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Cutout.
 *
 * The page is cut down to a shape, turning as it goes, and the piece is tossed
 * off the top like a card, end over end. The next page tumbles up from the
 * bottom as a different shape and does the same thing backwards: unwinding as
 * it opens, and gliding into the edges until there is no shape left.
 *
 * The cut closes and turns over a page that stays where it is, at the size it
 * was, so what is on it can be read until it is thrown.
 *
 * Inspired by the transition on therechabite.com.au.
 *
 *   // app/layout.tsx
 *   <CutoutTransition>{children}</CutoutTransition>
 *
 *   // a shape of your own: points around a centre at 0,0, about 1 across each way
 *   <CutoutTransition out={logo} into={logo}>{children}</CutoutTransition>
 */
export type CutoutPoint = readonly [x: number, y: number]
export type CutoutShape = 'mixed' | 'keyhole' | 'ticket' | 'flower' | 'heart' | readonly CutoutPoint[]

export type CutoutOptions = {
  /** What the page is cut to on its way out. "mixed" picks one each time. */
  out: CutoutShape
  /** What the next page arrives as. "mixed" picks one each time, never the same as the one leaving. */
  into: CutoutShape
  /** How big the piece is once it has been cut, as a share of the screen's shorter side. */
  size: number
  /** Degrees the leaving piece has turned by the time it is gone. The next one unwinds as far. */
  spin: number
  /** Degrees each piece tumbles, end over end, on its way off and on. 0 keeps them flat. */
  flip: number
  /** Which way the piece is thrown. The next page comes from the opposite side. */
  drift: 'up' | 'down' | 'left' | 'right'
  /** Seconds the page takes to be cut and thrown. */
  duration: number
  /** Seconds the next page takes to arrive and open. It starts while the last piece is still leaving. */
  reveal: number
  /** Divides the duration. Above 1 is faster. */
  speed: number
  /** The colour behind the pieces. "custom" applies no preset, leaving --cutout-ground to you. */
  palette: 'lilac' | 'poppy' | 'lime' | 'ink' | 'custom'
}

const DEFAULTS: CutoutOptions = {
  out: 'mixed',
  into: 'mixed',
  size: 0.52,
  spin: 90,
  flip: 180,
  drift: 'up',
  duration: 0.65,
  reveal: 1.45,
  speed: 1,
  palette: 'lilac',
}

const arc = (cx: number, cy: number, r: number, from: number, to: number, steps: number): CutoutPoint[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })

/** Points around 0,0, y pointing down. Each can be seen whole from its centre, which is what lets it be sized to a screen. */
const SHAPES: Record<string, CutoutPoint[]> = {
  keyhole: [...arc(0, -0.34, 0.62, 118, 422, 56), [0.5, 1], [-0.5, 1]],
  ticket: [[-1.2, -0.74], [1.2, -0.74], ...arc(1.2, 0, 0.26, -90, -270, 18), [1.2, 0.74], [-1.2, 0.74], ...arc(-1.2, 0, 0.26, 90, -90, 18)],
  flower: Array.from({ length: 110 }, (_, i) => {
    const a = (i / 110) * 2 * Math.PI - Math.PI / 2
    const r = 0.8 + 0.24 * Math.cos(5 * (a + Math.PI / 2))
    return [r * Math.cos(a), r * Math.sin(a)] as const
  }),
  heart: Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * 2 * Math.PI
    const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)
    return [Math.sin(a) ** 3 * 1.08, -(y + 2) / 15] as const
  }),
}
const NAMES = Object.keys(SHAPES)

const pick = (s: CutoutShape, not?: string): { name?: string; points: readonly CutoutPoint[] } => {
  if (typeof s !== 'string') return { points: s }
  const from = NAMES.filter((n) => n !== not)
  const name = s === 'mixed' || !SHAPES[s] ? from[Math.floor(Math.random() * from.length)] : s
  return { name, points: SHAPES[name] }
}

/** How far the outline is from its centre in the direction of a point. */
function reach(points: readonly CutoutPoint[], dx: number, dy: number) {
  let far = 0
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i]
    const [bx, by] = points[(i + 1) % points.length]
    const ex = bx - ax
    const ey = by - ay
    const det = dx * ey - dy * ex
    if (Math.abs(det) < 1e-9) continue
    const t = (ax * ey - ay * ex) / det
    const u = (ax * dy - ay * dx) / det
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) far = Math.max(far, t)
  }
  return far || 1
}

/** The size at which the shape, upright and centred, has the whole screen inside it. */
function cover(points: readonly CutoutPoint[], w: number, h: number) {
  let size = 0
  for (let i = 0; i <= 24; i++) {
    const s = i / 12 - 1
    for (const [x, y] of [[s * w, h], [s * w, -h], [w, s * h], [-w, s * h]]) size = Math.max(size, 1 / reach(points, x / 2, y / 2))
  }
  return size * 1.03
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
/** How far through a stretch of the run, 0 to 1. */
const during = (t: number, from: number, to: number) => clamp((t - from) / (to - from))
const STEPS = 80
/** How much of the throw has gone by when the next page sets off, so the two pass each other. */
const PASS = 0.8

/**
 * Opening: a soft start, a swell, and a glide into the edges. Two parabolas
 * that meet at the same height and the same speed. The cut slows into its size,
 * and this is what makes the opening its other half rather than its opposite.
 */
const swell = (p: number) => (p < 0.45 ? (p * p) / 0.45 : 1 - (1 - p) ** 2 / 0.55)
/**
 * The run ends part way down the glide, with the screen just covered. Waiting
 * for it to stop would be a third of a second of nothing, and nothing can be
 * clicked until the transition is over.
 */
const GLIDE = 0.8
const OVER = 1.1

export const CutoutTransition = createViewTransition<CutoutOptions>({
  name: 'cutout',
  defaults: DEFAULTS,
  defs: null,
  duration: (o) => (o.duration * PASS + o.reveal) / o.speed,

  prepare: (o) => {
    const root = document.documentElement
    // Each preset is a rule on this, so with "custom" the variable is left to you.
    root.dataset.cutout = o.palette
  },

  ready: (o, seconds) => {
    const w = window.innerWidth
    const h = window.innerHeight
    const short = Math.min(w, h)
    const leaving = pick(o.out)
    const coming = pick(o.into, leaving.name)

    const cut = (o.size * short) / 2
    const outFull = cover(leaving.points, w, h)
    const inFull = cover(coming.points, w, h) * OVER
    const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[o.drift]
    // Off the screen from the middle, whatever the shape and whichever way up it is.
    const away = (points: readonly CutoutPoint[]) => (dx ? w : h) / 2 + cut * Math.max(...points.map(([x, y]) => Math.hypot(x, y))) + 8

    const frame = (points: readonly CutoutPoint[], size: number, turn: number, shift: number, tumble: number) => {
      const c = Math.cos((turn * Math.PI) / 180) * size
      const s = Math.sin((turn * Math.PI) / 180) * size
      const clip = points.map(([x, y]) => `${(w / 2 + x * c - y * s).toFixed(1)}px ${(h / 2 + x * s + y * c).toFixed(1)}px`)
      // Tumbling is about the piece's own middle, which is the middle of the page it was cut from.
      const over = dx ? `rotateY(${(dx * tumble).toFixed(1)}deg)` : `rotateX(${(-dy * tumble).toFixed(1)}deg)`
      return {
        clipPath: `polygon(${clip.join(',')})`,
        transform: `translate(${(dx * shift).toFixed(1)}px, ${(dy * shift).toFixed(1)}px) perspective(${(short * 1.6).toFixed(0)}px) ${over}`,
      }
    }

    const old: Keyframe[] = []
    const next: Keyframe[] = []
    const whole = o.duration * PASS + o.reveal
    for (let i = 0; i <= STEPS; i++) {
      const offset = i / STEPS
      // Each page runs on a clock of its own, 0 to 1.
      const t = (offset * whole) / o.duration
      const u = Math.max(0, (offset * whole - o.duration * PASS) / o.reveal)

      // The cut closes fast and eases into its size while the turn gathers, so
      // it is still spinning up when it is thrown.
      const close = during(t, 0, 0.89)
      const thrown = during(t, 0.4, 1)
      old.push({
        offset,
        ...frame(leaving.points, outFull + (cut - outFull) * (1 - (1 - close) ** 2.4), o.spin * clamp(t) ** 2, away(leaving.points) * thrown ** 3, o.flip * thrown ** 1.7),
      })

      // The same, the other way about: up and slowing, already unwinding, and
      // the turn runs out as the page does.
      const rise = 1 - (1 - during(u, 0, 0.31)) ** 3
      const unwound = (1 - u) ** 2
      next.push({
        offset,
        ...frame(coming.points, cut + (inFull - cut) * swell(during(u, 0.2, 1) * GLIDE), -o.spin * unwound, -away(coming.points) * (1 - rise), -o.flip * (1 - rise)),
      })
    }
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const
    const root = document.documentElement
    root.animate(old, { ...timing, pseudoElement: '::view-transition-old(root)' })
    root.animate(next, { ...timing, pseudoElement: '::view-transition-new(root)' })
  },
})
