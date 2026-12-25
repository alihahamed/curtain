'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

/**
 * Burst.
 *
 * The page is seen through a star that closes on it, ring inside ring, until
 * nothing is left but a spark. The route swaps behind it. The spark draws
 * itself in, then goes off, and the next page is what is behind it.
 *
 * Every ring is the whole screen with a star cut out of it, painted smallest
 * hole first, so there are no seams between them to line up. All of it is
 * drawn from one number per phase.
 *
 * Inspired by the transition on designbomb.it.
 *
 *   // app/layout.tsx
 *   <BurstTransition>{children}</BurstTransition>
 */
export type BurstOptions = {
  /** How many points the star has. */
  points: number
  /** How deep the notches between them cut, 0 to 0.8. 0 is nearly a circle. */
  depth: number
  /** How uneven the points are, 0 to 1. 0 is a drawn star, 1 is a comic-book bang. */
  wild: number
  /** Degrees the star turns while it closes, and again while it opens. */
  spin: number
  /** Degrees each ring is turned from the one inside it. */
  twist: number
  /** How far apart the rings travel, 0 to 0.6. Bigger is thicker bands of colour. */
  spread: number
  /** Where it closes to: the middle of the screen, or wherever was clicked. */
  from: 'center' | 'click'
  /** Seconds the star takes to close, and to open. */
  duration: number
  /** Seconds the spark sits before it goes off. The route swaps during this beat. */
  hold: number
  /** Multiplies the whole timeline. Above 1 is faster. */
  speed: number
  /** Ring and ground colours. "custom" applies no preset, leaving the --burst variables to you. */
  palette: 'fiesta' | 'sherbet' | 'lagoon' | 'mono' | 'custom'
}

const DEFAULTS: BurstOptions = {
  points: 9,
  depth: 0.45,
  wild: 0,
  spin: 50,
  twist: 0,
  spread: 0.3,
  from: 'center',
  duration: 0.8,
  hold: 0.16,
  speed: 1,
  palette: 'fiesta',
}

/** Four rings and the ground. The first is the hole the page shows through. */
const LAYERS = [1, 2, 3, 4, 5]
/** Radius each layer rests at while the screen is covered, in px. Together, the spark. */
const SPARK = [0, 5, 10, 15, 20]
const LAST = LAYERS.length - 1

type Rig = {
  paths: SVGPathElement[]
  w: number
  h: number
  cx: number
  cy: number
  /** Radius at which even the notches are past the farthest corner. */
  full: number
  o: BurstOptions
  /** Length of each point, as a share of the radius. */
  reach: number[]
}

/** Where the last pointer went down, as fractions of the viewport. */
let pointer = { x: 0.5, y: 0.5 }
/** The overlay is mounted once and there is never more than one navigation in flight. */
let rig: Rig | null = null

/** Measured at the start of every navigation, so a resized window is never drawn stale. */
function prepare(overlay: HTMLDivElement, options: BurstOptions): Rig | null {
  const svg = overlay.querySelector('svg')
  const paths = Array.from(overlay.querySelectorAll('path'))
  if (!svg || paths.length !== LAYERS.length) return null

  const w = overlay.clientWidth
  const h = overlay.clientHeight
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)

  const o = {
    ...options,
    points: Math.max(4, Math.round(options.points)),
    depth: Math.min(0.8, Math.max(0, options.depth)),
    spread: Math.min(0.6, Math.max(0, options.spread)),
  }
  const at = o.from === 'click' ? pointer : { x: 0.5, y: 0.5 }
  const cx = at.x * w
  const cy = at.y * h
  const corner = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy))
  return {
    paths,
    w,
    h,
    cx,
    cy,
    // The 1.12 covers the flat between two points when the notches are shallow.
    full: (corner * 1.12) / (1 - o.depth),
    o,
    reach: Array.from({ length: o.points }, () => 1 + o.wild * (Math.random() * 1.1 - 0.35)),
  }
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function star(r: Rig, radius: number, turn: number) {
  const { cx, cy, o, reach } = r
  const step = Math.PI / o.points
  let d = ''
  for (let i = 0; i < o.points * 2; i++) {
    const tip = i % 2 === 0
    // A notch never moves with `wild`, so a covered screen stays covered.
    const len = radius * (tip ? Math.max(1 - o.depth, reach[i / 2]) : 1 - o.depth)
    const a = turn + i * step - Math.PI / 2
    d += `${i ? 'L' : 'M'}${(cx + len * Math.cos(a)).toFixed(1)} ${(cy + len * Math.sin(a)).toFixed(1)}`
  }
  return `${d}Z`
}

/**
 * Bends the zoom so it hurries through the small sizes. A star a few pixels
 * across is a dot on an empty screen, and left alone the zoom spends a third
 * of its time there.
 */
const HURRY = 0.6

/**
 * `open` is 0 with the screen covered and 1 with it clear. The radius grows by
 * multiplying rather than adding, which is what makes it read as a zoom at one
 * steady rate instead of a shape that crawls and then vanishes.
 */
function paint(r: Rig, open: number, turn: number, spark = 1) {
  const { w, h, o } = r
  const room = 1 - o.spread
  r.paths.forEach((path, i) => {
    // The hole is always the smallest, so it is first to close and last to
    // open, and the rings show on the way through in both directions.
    const lag = (o.spread * (LAST - i)) / LAST
    const p = clamp((open - lag) / room)
    const rest = Math.max(0.5, SPARK[i] * spark)
    const radius = open <= 0 ? SPARK[i] * spark : rest * Math.pow(r.full / rest, Math.pow(p, HURRY))
    const angle = ((turn + i * o.twist) * Math.PI) / 180
    path.setAttribute('d', `M0 0H${w}V${h}H0Z${radius > 0.6 ? star(r, radius, angle) : ''}`)
  })
}

export const BurstTransition = createTransition<BurstOptions>({
  timeout: 6000,
  defaults: DEFAULTS,

  overlay: (o) => (
    <div className={`burst ${o.palette === 'custom' ? '' : `burst-${o.palette}`}`}>
      <svg aria-hidden preserveAspectRatio="none">
        {LAYERS.map((n) => (
          <path key={n} className={`burst-${n}`} fillRule="evenodd" />
        ))}
      </svg>
    </div>
  ),

  setup: () => {
    document.addEventListener(
      'pointerdown',
      (e) => {
        pointer = { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight }
      },
      { capture: true, passive: true },
    )
  },

  leave: ({ overlay, options, done }) => {
    rig = prepare(overlay, options)
    if (!rig) {
      done()
      return
    }
    const r = rig
    const v = { open: 1 }
    const tl = gsap.timeline({ onComplete: done })
    tl.to(v, {
      open: 0,
      duration: r.o.duration,
      ease: 'sine.in',
      onUpdate: () => paint(r, v.open, (1 - v.open) * r.o.spin),
    })
    tl.timeScale(r.o.speed)
    return () => tl.kill()
  },

  enter: ({ overlay, options, done }) => {
    rig ??= prepare(overlay, options)
    if (!rig) {
      done()
      return
    }
    const r = rig
    const { spin } = r.o
    const v = { open: 0, spark: 1 }
    const draw = () => paint(r, v.open, spin + v.open * spin, v.spark)
    draw()
    const tl = gsap.timeline({
      onUpdate: draw,
      onComplete: () => {
        r.paths.forEach((p) => p.removeAttribute('d'))
        done()
      },
    })
    // The spark draws itself in before it goes off.
    tl.to(v, { spark: 0.45, duration: r.o.hold, ease: 'power2.in' })
    tl.to(v, { open: 1, duration: r.o.duration, ease: 'sine.out' })
    tl.to(v, { spark: 1, duration: 0.01 }, '<')
    tl.timeScale(r.o.speed)
    return () => tl.kill()
  },
})
