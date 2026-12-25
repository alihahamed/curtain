'use client'

import { createViewTransition } from './view-transition-core'
import './transitions.css'

/**
 * Folder.
 *
 * The page turns out to be the top sheet of a folder. It shrinks into a row of
 * them with its own name on the tab, and the next page is tossed up from below
 * as another folder, tilted, straightening as it lands in front.
 *
 * Nothing is thrown away: the page being left is filed, and stays in view until
 * the next one covers it.
 *
 * Inspired by the transition on theneue.academy.
 *
 *   // app/layout.tsx
 *   <FolderTransition>{children}</FolderTransition>
 *
 *   // your own names for the tabs
 *   <FolderTransition label={(path) => titles[path]}>{children}</FolderTransition>
 */
export type FolderOptions = {
  /** What a page's tab says, from its path. The last part of the path by default, and "Home" for the front page. */
  label: (path: string) => string
  /** Degrees the next page is tilted as it comes up. Below 0 leans it the other way. */
  tilt: number
  /** How small the page gets when it is filed, as a share of the screen. */
  size: number
  /** Folders already standing behind it, 0 to 3. */
  files: number
  /** Seconds the page takes to be filed. */
  duration: number
  /** Seconds the next page takes to come up and settle. It sets off while the last one is still shrinking. */
  reveal: number
  /** Divides the duration. Above 1 is faster. */
  speed: number
  /** The desk and the card. "custom" applies no preset, leaving --folder-desk and the rest to you. */
  palette: 'manila' | 'stationery' | 'blueprint' | 'graphite' | 'custom'
}

const named = (path: string) => {
  const last = decodeURIComponent(path.split('/').filter(Boolean).at(-1) ?? 'home').replace(/[-_]+/g, ' ')
  return last.charAt(0).toUpperCase() + last.slice(1)
}

const DEFAULTS: FolderOptions = {
  label: named,
  tilt: 14,
  size: 0.8,
  files: 2,
  duration: 0.6,
  reveal: 0.95,
  speed: 1,
  palette: 'manila',
}

/** Card showing round a page, and how far the tab stands above that. In px, as in transitions.css. */
const RIM = 14
const TAB = 40
/** How much of the filing has gone by when the next page sets off. */
const PASS = 0.55
const STEPS = 60

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** A CSS cubic-bezier as a function, so several can share one set of keyframes. */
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

/** Shrinking gathers itself first, then runs out slowly as the next page passes over it. */
const file = bezier(0.4, 0, 0.12, 1)
/** Up fast, and slow into place. */
const rise = bezier(0.05, 0.8, 0.45, 1)
/** The tilt holds until it is well up, which is what makes it look tossed and not turned. */
const level = bezier(0.16, -0.19, 0.3, 1.02)

export const FolderTransition = createViewTransition<FolderOptions>({
  name: 'folder',
  defaults: DEFAULTS,
  defs: (o) => (
    <div className="folder-pieces" aria-hidden="true">
      {Array.from({ length: Math.min(3, Math.max(0, Math.round(o.files))) }, (_, i) => (
        <div key={i} className={`folder-card folder-behind-${i + 1}`}>
          <span className="folder-tab" />
        </div>
      ))}
      <div className="folder-card folder-last">
        <span className="folder-tab">
          <b />
        </span>
      </div>
      <div className={`folder-card folder-next ${o.tilt < 0 ? 'folder-leftward' : ''}`}>
        <span className="folder-tab">
          <b />
        </span>
      </div>
    </div>
  ),
  duration: (o) => (o.duration * PASS + o.reveal) / o.speed,

  prepare: (o, { from, to }) => {
    const root = document.documentElement
    // Each preset is a rule on this, so with "custom" the variables are left to you.
    root.dataset.folder = o.palette
    delete root.dataset.folderOpen
    for (const [piece, path] of [['last', from], ['next', to]]) {
      const name = document.querySelector(`.folder-${piece} b`)
      if (name) name.textContent = o.label(path)
    }
  },

  // The next page gets a name of its own, so that folders can stand between the two.
  swap: () => {
    document.documentElement.dataset.folderOpen = ''
  },

  ready: (o, seconds) => {
    const root = document.documentElement
    const w = window.innerWidth
    const h = window.innerHeight
    const whole = o.duration * PASS + o.reveal
    const timing = { duration: seconds * 1000, fill: 'both', easing: 'linear' } as const

    /** Turned and sized about the middle of the screen, then moved. `up` and `out` put a card round the page it belongs to. */
    const place = (x: number, y: number, turn: number, size: number, out = 0, up = 0) =>
      `translate(${(w / 2 + x).toFixed(2)}px, ${(h / 2 + y).toFixed(2)}px) rotate(${turn.toFixed(3)}deg) scale(${size.toFixed(5)}) translate(${-w / 2 - out}px, ${-h / 2 - up}px)`

    const run = (name: string, frame: (filed: number, t: number) => Keyframe) => {
      const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
        const seen = (i / STEPS) * whole
        return { offset: i / STEPS, ...frame(file(clamp(seen / o.duration)), clamp((seen - o.duration * PASS) / o.reveal)) }
      })
      root.animate(frames, { ...timing, pseudoElement: `::view-transition-${name}` })
    }

    const lean = -Math.sign(o.tilt) * 1.6
    /** Low enough that the tabs behind have room above it. */
    const low = h * (1 - o.size) * 0.5 - 0.05 * h
    const last = (filed: number, out = 0, up = 0) => place(0, low * filed, lean * filed, 1 - (1 - o.size) * filed, out, up)
    run('group(root)', (filed) => ({ transform: last(filed) }))
    run('old(root)', (filed) => ({ borderRadius: `${(12 * filed).toFixed(1)}px` }))
    run('group(folder-last)', (filed) => ({ transform: last(filed, RIM, RIM + TAB) }))

    // Each one behind stands a tab higher and a little smaller, and comes out after the one in front.
    for (let i = 1; i <= Math.min(3, Math.round(o.files)); i++) {
      const size = o.size * (1 - 0.035 * i)
      const turn = lean + (i % 2 ? 2.4 : -1.2) * Math.sign(o.tilt || 1)
      run(`group(folder-behind-${i})`, (filed) => {
        const out = clamp(filed * (1 + 0.15 * i) - 0.15 * i)
        return { transform: place(0, (low - i * (TAB * 0.72) - (h * o.size * 0.035 * i) / 2) * out, turn * out, 1 - (1 - size) * filed, RIM, RIM + TAB) }
      })
    }

    const next = (t: number, out = 0, up = 0) => {
      const left = 1 - level(t)
      return place(0, 1.22 * h * (1 - rise(t)), o.tilt * left, 1 - 0.046 * left, out, up)
    }
    run('group(folder-page)', (_, t) => ({ transform: next(t) }))
    run('new(folder-page)', (_, t) => ({ borderRadius: `${(12 * Math.min(1, (1 - level(t)) * 6)).toFixed(1)}px` }))
    run('group(folder-next)', (_, t) => ({ transform: next(t, RIM, RIM + TAB) }))
  },
})
