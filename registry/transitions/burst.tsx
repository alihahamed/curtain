'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

/**
 * Burst.
 *
 * The page is seen through a star that flies in, hangs for a moment filling the
 * screen, then snaps shut to a spark, turning the whole time. The route swaps
 * behind it. Then the same thing the other way round, and the next page is
 * what is behind it.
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
  /** How big the star is where it hangs, as a share of the screen's shorter side. */
  size: number
  /** Thickness of each band of colour, as a share of the star's own size. */
  bands: number
  /** Degrees the star turns while it closes, and again while it opens. */
  spin: number
  /** Degrees each ring is turned from the one inside it. */
  twist: number
  /** Where it closes to: the middle of the screen, or wherever was clicked. */
  from: 'center' | 'click'
  /** Seconds the star takes to close. */
  duration: number
  /** Seconds the next page takes to arrive, once the star has opened to its full size. */
  reveal: number
  /** Seconds the spark sits before it goes off. The route swaps during this beat. */
  hold: number
  /** Multiplies the whole timeline. Above 1 is faster. */
  speed: number
  /** Ring and ground colours. "custom" applies no preset, leaving the --burst variables to you. */
  palette: 'fiesta' | 'sherbet' | 'lagoon' | 'mono' | 'custom'
}

const DEFAULTS: BurstOptions = {
  points: 8,
  depth: 0.62,
  wild: 0,
  size: 0.64,
  bands: 0.84,
  spin: 180,
  twist: 0,
  from: 'center',
  duration: 0.85,
  reveal: 1,
  hold: 0.12,
  speed: 1,
  palette: 'fiesta',
}

/** Four rings and the ground. The first is the hole the page shows through. */
const LAYERS = [1, 2, 3, 4, 5]
/** Radius of the outermost ring while the screen is covered, in px. */
const SPARK = 9
/** From a spark back out to where it hangs, as a share of the time closing takes. */
const OUT = 0.7
/**
 * The star leaving is the next page arriving, so it gathers speed more gently
 * than it did shutting. Any harder and the page is flung open rather than shown.
 */
const leaving = (p: number) => Math.pow(p, 1.6)

type Rig = {
  paths: SVGPathElement[]
  w: number
  h: number
  cx: number
  cy: number
  /** Radius of the hole at which even its notches are past the farthest corner. */
  full: number
  /** Radius of the hole where the star hangs. */
  hang: number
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
    hang: (o.size * Math.min(w, h)) / 2,
    o,
    reach: Array.from({ length: o.points }, () => 1 + o.wild * (Math.random() * 1.1 - 0.35)),
  }
}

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
 * Draws the star with its hole at a radius. The rings are a fixed multiple of
 * it, so the whole thing scales as one solid piece.
 */
function paint(r: Rig, hole: number, turn: number) {
  const { w, h, o } = r
  const spark = SPARK / (1 + LAYERS.length * o.bands)
  const covered = hole <= spark
  const size = Math.max(spark, hole)
  r.paths.forEach((path, i) => {
    const shut = covered && i === 0
    const angle = ((turn + i * o.twist) * Math.PI) / 180
    path.setAttribute('d', `M0 0H${w}V${h}H0Z${shut ? '' : star(r, size * (1 + i * o.bands), angle)}`)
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
    const v = { hole: r.full, turn: 0 }
    const tl = gsap.timeline({
      onUpdate: () => paint(r, v.hole, v.turn),
      onComplete: done,
    })
    // Two halves that meet at a standstill: thrown in and slowing until it
    // hangs, then dropped and gathering speed until it is shut. The turn rides
    // the same curve, so size and spin come to rest together.
    const half = r.o.duration / 2
    tl.to(v, { hole: r.hang, turn: r.o.spin / 2, duration: half, ease: 'power1.out' })
    tl.to(v, { hole: 0, turn: r.o.spin, duration: half, ease: 'power1.in' })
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
    const v = { hole: 0, turn: spin }
    paint(r, 0, spin)
    const tl = gsap.timeline({
      onUpdate: () => paint(r, v.hole, v.turn),
      onComplete: () => {
        r.paths.forEach((p) => p.removeAttribute('d'))
        done()
      },
    })
    tl.to(v, { hole: r.hang, turn: spin * 1.5, duration: r.o.duration * OUT, ease: 'power1.out' }, r.o.hold)
    tl.to(v, { hole: r.full, turn: spin * 2, duration: r.o.reveal, ease: leaving })
    tl.timeScale(r.o.speed)
    return () => tl.kill()
  },
})
