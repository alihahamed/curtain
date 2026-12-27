'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Block.
 *
 * One flat block rises out of the bottom corner, stops with a strip of the page
 * still showing, shuts, and is gone in a single sweep to the side.
 *
 * It has weight: the page being left is shoved ahead of it as it grows, and the
 * next one is drawn in behind it as it goes, at a part of its speed.
 *
 * The block is the colour of the words on the page being left, so nothing new
 * is brought to the screen: black on a white page, white on a black one.
 *
 * Inspired by the transition on kasperlaigaardstudio.com.
 *
 *   // app/layout.tsx
 *   <BlockTransition>{children}</BlockTransition>
 */
export type BlockOptions = {
  /** The bottom corner it rises from. It sweeps off to the other side. */
  from: 'right' | 'left'
  /** How wide the strip is that it leaves before it shuts, as a share of the screen. 0 goes straight through. */
  strip: number
  /** How far the pages are moved by it, as a share of the screen. 0 keeps them still. */
  pull: number
  /** Seconds it takes to cover the page. */
  duration: number
  /** Seconds the sweep takes. */
  reveal: number
  /** Divides the whole run. Above 1 is faster. */
  speed: number
  /** "words" is the colour of the text on the page being left. "custom" applies nothing, leaving --block-fill to you. */
  palette: 'words' | 'ink' | 'paper' | 'custom'
}

const DEFAULTS: BlockOptions = {
  from: 'right',
  strip: 0.1,
  pull: 0.22,
  duration: 0.74,
  reveal: 0.82,
  speed: 1,
  palette: 'words',
}

const FRAMES = 80
/** How wide it already is as it comes over the edge. */
const START = 0.3
/** Seconds it is shut. Long enough to land, too short to be a pause. */
const SHUT = 0.05

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** A CSS cubic-bezier as a function. One curve does for every side of the block. */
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
const ease = bezier(0.7, 0.05, 0.27, 1)

const pc = (n: number) => `${(n * 100).toFixed(3)}%`

export const BlockTransition = createViewTransition<BlockOptions>({
  name: 'block',
  defaults: DEFAULTS,
  defs: <div className="block-sheet" aria-hidden="true" />,
  duration: (o) => (o.duration + SHUT + o.reveal) / o.speed,

  prepare: (o) => {
    const root = document.documentElement
    // Each preset is a rule on this, so with "custom" the variable is left to you.
    root.dataset.block = o.palette
    delete root.dataset.blockOpen
    if (o.palette === 'words') {
      // The words nearest the middle of the screen, whose colour is not always the body's.
      const words = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2) ?? document.body
      root.style.setProperty('--block-words', getComputedStyle(words).color)
    }
  },
  // The next page gets a name of its own, so it can wait behind the block.
  swap: () => {
    document.documentElement.dataset.blockOpen = ''
  },

  ready: (o, seconds) => {
    const way = o.from === 'left' ? -1 : 1
    const whole = o.duration + SHUT + o.reveal
    // Two thirds of covering is the rise. The rest is the strip, and shutting it.
    const rise = o.strip ? o.duration * 0.68 : o.duration
    const shut = o.duration * 0.27
    const inset = (top: number, right: number, left: number) => `inset(${pc(top)} ${pc(way > 0 ? right : left)} 0 ${pc(way > 0 ? left : right)})`

    const block: Keyframe[] = []
    const last: Keyframe[] = []
    const next: Keyframe[] = []
    const pages: Keyframe[] = []
    for (let i = 0; i <= FRAMES; i++) {
      const offset = i / FRAMES
      const time = offset * whole
      const up = ease(clamp(time / rise))
      const closed = o.strip ? ease(clamp((time - o.duration + shut) / shut)) : up
      const gone = ease(clamp((time - o.duration - SHUT) / o.reveal))
      const left = o.strip ? 1 - START - (1 - START - o.strip) * up - o.strip * closed : (1 - START) * (1 - up)
      block.push({ offset, clipPath: inset(1 - up, gone, left) })

      // Shoved up and away, and larger by as much, so no edge of it is dragged into view.
      const shove = (o.pull / 2.5) * (up * 0.8 + closed * 0.2)
      last.push({ offset, transform: `translate(${pc(-way * shove)}, ${pc(-shove)}) scale(${(1 + 2 * shove).toFixed(4)})` })
      // Drawn in by the trailing side of the block, and only ever seen on the far side of it.
      next.push({ offset, clipPath: inset(0, 0, 1 - gone) })
      pages.push({ offset, transform: `translate(${pc(way * o.pull * (1 - gone))}, 0)` })
    }
    const root = document.documentElement
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const
    root.animate(block, { ...timing, pseudoElement: '::view-transition-group(block-sheet)' })
    root.animate(last, { ...timing, pseudoElement: '::view-transition-old(root)' })
    root.animate(next, { ...timing, pseudoElement: '::view-transition-group(block-page)' })
    root.animate(pages, { ...timing, pseudoElement: '::view-transition-new(block-page)' })
  },
})
