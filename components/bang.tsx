'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

/**
 * Bang.
 *
 * A comic-book explosion. The page is seen through a star that gathers itself
 * up, dives into whatever was pressed, and stops dead. Then it goes off, and
 * the page inside it is the next one.
 *
 * Everything is weighed towards that one hit: the way in is quiet, nothing at
 * all moves for a beat before it, and the shake, the smoke and the speed lines
 * all belong to it. The ink is redrawn twelve times a second, the way a cartoon
 * is, while the move itself runs at whatever the screen does.
 *
 * Drawn on one canvas, and every frame is worked out from the time alone.
 *
 *   // app/layout.tsx
 *   <BangTransition>{children}</BangTransition>
 */
export type BangOptions = {
  /** Lettering over the explosion. "dokan" is the same word in Japanese. */
  word: 'none' | 'bang' | 'dokan'
  /** Where it goes off: wherever was pressed, or the middle of the screen. */
  from: 'click' | 'center'
  /** How many points the star has, 8 to 28. */
  points: number
  /** How big the star is where it hangs, as a share of the screen's shorter side. */
  size: number
  /** Clouds of smoke thrown out by the hit, 0 to 5. */
  smoke: number
  /** How hard the hit shakes the drawing. 0 is not at all. */
  shake: number
  /** Seconds the page takes to be gathered up. */
  duration: number
  /** Seconds nothing moves before it goes off. The route swaps just before this. */
  freeze: number
  /** Seconds the star hangs with the next page in it. A word adds a little to this. */
  hold: number
  /** Seconds the star takes to open to the whole screen. */
  reveal: number
  /** Multiplies the whole timeline. Above 1 is faster. */
  speed: number
  /** Colours. "custom" applies no preset, leaving the --bang variables to you. */
  palette: 'pop' | 'red' | 'manga' | 'custom'
}

const DEFAULTS: BangOptions = {
  word: 'none',
  from: 'click',
  points: 15,
  size: 0.4,
  smoke: 5,
  shake: 1,
  duration: 0.6,
  freeze: 0.1,
  hold: 0.3,
  reveal: 0.38,
  speed: 1,
  palette: 'pop',
}

/** How much bigger the coloured star is than the one the page shows through. */
const BAND = 1.34
/** How often the ink is redrawn, a second. */
const INK_RATE = 12
/** How far past the last of the star the flecks of ink outlive it, in seconds. */
const FLECKS = 0.27
/** The notches reach at least this share of the radius, so a star this much over size covers. */
const NOTCH = 0.56
/** Angle, distance and size of each cloud. Uneven on purpose: evenly spread they look stuck on. */
const SMOKE = [
  [-2.55, 0.7, 0.12],
  [0.3, 0.78, 0.1],
  [2.75, 0.76, 0.085],
  [-0.62, 0.74, 0.075],
  [2.05, 0.66, 0.06],
]
/** One cloud, as circles: across, down, radius. */
const PUFF = [
  [0, 0, 1],
  [-0.8, 0.25, 0.7],
  [0.8, 0.2, 0.75],
  [-0.35, -0.55, 0.72],
  [0.45, -0.5, 0.66],
]

/** Drawn by hand on a box 100 high, so there is no font to load: width, then outline. */
const LETTERS: Record<string, [number, string]> = {
  B: [72, 'M2 5L40 0Q67 1 66 24Q65 40 54 47Q74 53 72 75Q70 101 38 100L0 97ZM25 21L25 38L36 37Q43 35 42 28Q41 20 34 20ZM24 58L24 80L37 80Q47 78 46 69Q45 58 36 58Z'],
  A: [80, 'M24 2L54 0L82 97L55 100L50 83L30 84L26 100L-2 97ZM39 32L46 62L33 63Z'],
  N: [76, 'M0 3L25 0L50 48L48 3L73 0L76 97L52 100L25 50L27 100L2 97Z'],
  G: [74, 'M69 31L45 35Q43 22 35 22Q24 24 24 50Q24 78 36 78Q46 78 47 66L36 66L35 46L73 43L73 97L56 99L51 89Q43 102 28 100Q0 96 0 50Q0 0 35 0Q64 0 69 31Z'],
  '!': [34, 'M0 0L36 3L28 64L9 64ZM8 74L28 72L30 98L6 100Z'],
}
/** Brush strokes laid over each other, all wound the same way so a crossing is not a hole. */
const STROKES: Record<string, [number, string]> = {
  ド: [94, 'M16 0L42 -3L40 101L15 98ZM36 29L80 51L71 75L36 57ZM53 7L65 1L75 21L63 27ZM74 -2L86 -8L96 12L84 18Z'],
  カ: [88, 'M1 22L88 15L87 39L2 47ZM63 18L88 15L82 86L70 102L45 98L43 77L57 78ZM29 -3L55 -6L51 42L39 76L17 104L-3 86L15 64L27 38Z'],
  ン: [98, 'M2 15L12 -1L46 15L38 35ZM5 77L34 67L60 45L77 13L99 25L83 62L54 89L13 103Z'],
}
/** Tilt, rise and size of each letter, and which way it is thrown when the page opens. */
type Letter = { char: string; tilt: number; rise: number; grow: number; x: number; y: number }
const WORDS: Record<'bang' | 'dokan', Letter[]> = {
  bang: [
    { char: 'B', tilt: -10, rise: 6, grow: 1.08, x: -0.7, y: 0.35 },
    { char: 'A', tilt: -3, rise: -3, grow: 0.96, x: -0.45, y: -0.95 },
    { char: 'N', tilt: 4, rise: 2, grow: 1, x: 0.05, y: 1.05 },
    { char: 'G', tilt: -2, rise: -5, grow: 1.04, x: 0.42, y: -0.95 },
    { char: '!', tilt: 9, rise: -9, grow: 1.2, x: 0.7, y: 0.3 },
  ],
  dokan: [
    { char: 'ド', tilt: -11, rise: 5, grow: 1.14, x: -0.75, y: 0.2 },
    { char: 'カ', tilt: 4, rise: -4, grow: 1, x: -0.25, y: -1 },
    { char: 'ン', tilt: -5, rise: 3, grow: 1.08, x: 0.2, y: 1.05 },
    { char: '!', tilt: 10, rise: -8, grow: 1.24, x: 0.7, y: -0.3 },
  ],
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p
/** How far through the stretch from a to b the time is, held at each end. */
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)))
const cubicIn = (p: number) => p * p * p
const cubicOut = (p: number) => 1 - Math.pow(1 - p, 3)
/** Past the mark and back to it. */
const backOut = (p: number, over: number) => 1 + (over + 1) * Math.pow(p - 1, 3) + over * Math.pow(p - 1, 2)

type Colours = Record<'ink' | 'ground' | 'dot' | 'band' | 'tint' | 'face' | 'shine', string>

/** When everything happens, in seconds from the press. */
type Clock = Record<'gathered' | 'swell' | 'dive' | 'still' | 'hit' | 'tuck' | 'open' | 'gone' | 'end', number>

type Rig = {
  g: CanvasRenderingContext2D
  w: number
  h: number
  /** Where it was pressed. */
  x: number
  y: number
  o: BangOptions
  clock: Clock
  colours: Colours
  dots: Dots
  /** Deals the points, so no two explosions are the same star. */
  seed: number
  letters: { path: Path2D; width: number; rule: CanvasFillRule; as: Letter }[]
}

/** The star at one moment. The points and the body are apart, so the points can get there first. */
type Star = { x: number; y: number; tip: number; body: number; turn: number; wide: number; tall: number }

/** Where the last press was, as fractions of the viewport. */
let pointer = { x: 0.5, y: 0.5 }
/** The overlay is mounted once and there is never more than one navigation in flight. */
let rig: Rig | null = null

type Dots = { key: string; ground: HTMLCanvasElement; band: HTMLCanvasElement }
let printed: Dots | null = null

/** A sheet of dots on the diagonal, sized by where they are. */
function print(w: number, h: number, scale: number, gap: number, colour: string, size: (x: number, y: number) => number) {
  const sheet = document.createElement('canvas')
  sheet.width = Math.round(w * scale)
  sheet.height = Math.round(h * scale)
  const g = sheet.getContext('2d')
  if (!g) return sheet
  g.scale(scale, scale)
  g.fillStyle = colour
  g.beginPath()
  const n = Math.ceil(Math.hypot(w, h) / gap / 1.35)
  for (let i = -n; i <= n; i++) {
    for (let j = -n; j <= n; j++) {
      const x = w / 2 + (i - j) * gap * Math.SQRT1_2
      const y = h / 2 + (i + j) * gap * Math.SQRT1_2
      if (x < -gap || y < -gap || x > w + gap || y > h + gap) continue
      const r = size(x, y) * gap
      if (r < 0.4) continue
      g.moveTo(x + r, y)
      g.arc(x, y, r, 0, 7)
    }
  }
  g.fill()
  return sheet
}

/** Both sheets are thousands of circles, so they are printed once and kept until something changes. */
function dotsFor(w: number, h: number, scale: number, c: Colours): Dots {
  const key = [w, h, scale, c.dot, c.tint].join()
  if (printed?.key === key) return printed
  const unit = h / 720
  const far = Math.hypot(w, h) / 2
  printed = {
    key,
    // Heavier towards the corners.
    ground: print(w, h, scale, 17 * unit, c.dot, (x, y) => 0.08 + 0.44 * seg(Math.hypot(x - w / 2, y - h / 2) / far, 0.25, 1)),
    // Heavier towards the bottom, as if lit from above.
    band: print(w, h, scale, 13 * unit, c.tint, (_, y) => 0.56 * seg((y - h / 2) / (h * 0.47), -0.35, 0.95)),
  }
  return printed
}

function clockFor(o: BangOptions): Clock {
  const still = o.duration
  const hit = still + o.freeze
  const tuck = hit + Math.max(0.1, o.hold) + (o.word === 'none' ? 0 : 0.27)
  const open = tuck + 0.12
  const gone = open + o.reveal
  return {
    gathered: still * 0.5,
    swell: still * 0.63,
    dive: still * 0.8,
    still,
    hit,
    tuck,
    open,
    gone,
    end: gone + FLECKS,
  }
}

/** Measured at the start of every navigation, so a resized window is never drawn stale. */
function prepare(overlay: HTMLDivElement, options: BangOptions): Rig | null {
  const canvas = overlay.querySelector('canvas')
  const g = canvas?.getContext('2d')
  if (!canvas || !g) return null
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!w || !h) return null

  const scale = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  g.setTransform(scale, 0, 0, scale, 0, 0)
  g.lineJoin = 'miter'
  g.miterLimit = 14

  const style = getComputedStyle(overlay.firstElementChild as Element)
  const read = (name: string) => style.getPropertyValue(`--bang-${name}`).trim()
  const colours: Colours = {
    ink: read('ink'),
    ground: read('ground'),
    dot: read('dot'),
    band: read('band'),
    tint: read('tint'),
    face: read('face'),
    shine: read('shine'),
  }

  const o = { ...options, points: Math.min(28, Math.max(8, Math.round(options.points))) }
  const at = o.from === 'click' ? pointer : { x: 0.5, y: 0.5 }
  const letters = o.word === 'none' ? [] : WORDS[o.word]
  return {
    g,
    w,
    h,
    x: at.x * w,
    y: at.y * h,
    o,
    clock: clockFor(o),
    colours,
    dots: dotsFor(w, h, scale, colours),
    seed: Math.random() * 900,
    letters: letters.map((as) => {
      const stroked = as.char in STROKES
      const [width, d] = (stroked ? STROKES : LETTERS)[as.char]
      return { as, width, path: new Path2D(d), rule: stroked ? 'nonzero' : 'evenodd' }
    }),
  }
}

/** The same number for the same n for the whole of one explosion. */
function chance(r: Rig, n: number) {
  const s = Math.sin(n * 127.1 + r.seed * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** The outline of a star. `ring` keeps the page's edge and the band's from wobbling together. */
function outline(r: Rig, s: Star, tick: number, ring: number, dx = 0, dy = 0) {
  const { points } = r.o
  const path = new Path2D()
  const step = Math.PI / points
  let px = 0
  let py = 0
  for (let i = 0; i <= points * 2; i++) {
    const n = i % (points * 2)
    const sharp = n % 2 === 0
    const long = sharp ? 0.92 + 0.42 * chance(r, n + 1) * (n % 4 ? 1 : 0.7) : 0.6 + 0.07 * chance(r, n + 1)
    const wobble = 1 + (chance(r, n * 7 + tick * 13 + ring * 31) - 0.5) * (sharp ? 0.07 : 0.03)
    const a = n * step - Math.PI / 2 + (chance(r, n + 50) - 0.5) * step * 0.55 + s.turn
    const radius = (sharp ? s.tip : s.body) * long * wobble
    const x = s.x + radius * Math.cos(a) * s.wide + dx
    const y = s.y + radius * Math.sin(a) * s.tall + dy
    if (i === 0) path.moveTo(x, y)
    else {
      // Each edge sags a little towards the middle, as a pen would draw it.
      const mx = (px + x) / 2
      const my = (py + y) / 2
      path.quadraticCurveTo(mx + (s.x - mx) * 0.07, my + (s.y - my) * 0.07, x, y)
    }
    px = x
    py = y
  }
  path.closePath()
  return path
}

function speedLines(r: Rig, s: Star, tick: number, inner: number, far: number, amount: number) {
  if (amount <= 0) return
  const { g } = r
  g.fillStyle = r.colours.ink
  g.beginPath()
  for (let i = 0; i < 54; i++) {
    const a = ((i + chance(r, i + 200 + tick * 3) * 0.8) / 54) * Math.PI * 2
    const half = 0.006 + 0.02 * chance(r, i + 300 + tick * 5)
    const near = lerp(far, inner * (1.02 + 0.5 * chance(r, i + 400 + tick * 7)), amount)
    if (near >= far) continue
    g.moveTo(s.x + Math.cos(a) * near, s.y + Math.sin(a) * near)
    g.lineTo(s.x + Math.cos(a - half) * far, s.y + Math.sin(a - half) * far)
    g.lineTo(s.x + Math.cos(a + half) * far, s.y + Math.sin(a + half) * far)
  }
  g.fill()
}

function cloud(r: Rig, x: number, y: number, radius: number, k: number, tick: number) {
  if (radius < 1) return
  const { g } = r
  const edge = (6 * r.h) / 720
  // Shadow, outline, then the cloud itself.
  for (const [colour, grow, off] of [
    [r.colours.ink, edge, edge * 0.8],
    [r.colours.ink, edge, 0],
    [r.colours.shine, 0, 0],
  ] as const) {
    g.fillStyle = colour
    g.beginPath()
    PUFF.forEach(([px, py, pr], i) => {
      const q = radius * pr * (1 + (chance(r, k * 9 + i + tick) - 0.5) * 0.1) + grow
      const cx = x + px * radius + off
      const cy = y + py * radius + off
      g.moveTo(cx + q, cy)
      g.arc(cx, cy, q, 0, 7)
    })
    g.fill()
  }
}

/** One letter at a time, and thrown clear as the page opens behind them. */
function lettering(r: Rig, t: number) {
  const { g, w, h, clock, colours, letters } = r
  const scale = Math.min(w, h) * 0.0036
  const small = 1 - 0.18 * cubicOut(seg(t, clock.tuck, clock.open))
  const away = seg(t, clock.open, clock.open + 0.38)
  const thrown = 0.2 * away + 0.85 * away * away
  let left = -letters.reduce((sum, l) => sum + l.width * l.as.grow + 3, 0) / 2
  letters.forEach(({ as, path, width, rule }, i) => {
    const middle = left + (width * as.grow) / 2
    left += width * as.grow + 3
    const p = seg(t, clock.hit + 0.04 + i * 0.026, clock.hit + 0.24 + i * 0.026)
    if (p <= 0) return
    const z = scale * as.grow * backOut(p, 3.2) * small * (1 + 0.35 * away)
    const spin = away * (i - (letters.length - 1) / 2) * 55
    g.save()
    g.translate(w / 2 + middle * scale * small + as.x * thrown * w, h / 2 + as.rise * scale + as.y * thrown * h)
    g.rotate(((as.tilt + Math.sin(t * 16 + i * 1.7) * 1.1 + spin) * Math.PI) / 180)
    g.scale(z, z)
    g.translate(-width / 2, -50)
    g.lineJoin = 'round'
    g.strokeStyle = g.fillStyle = colours.ink
    g.lineWidth = 11
    for (let d = 9; d >= 0; d -= 3) {
      g.save()
      g.translate(d * 0.9, d)
      g.stroke(path)
      g.fill(path, rule)
      g.restore()
    }
    g.fillStyle = colours.shine
    g.fill(path, rule)
    // The face sits a little down and across, so the shine is left as a lit edge.
    g.clip(path, rule)
    g.fillStyle = colours.face
    g.translate(3.5, 5)
    g.fill(path, rule)
    g.restore()
  })
}

/** Ink knocked off the rim as it goes. The last thing to leave the page. */
function flecks(r: Rig, t: number, s: Star) {
  const { g, w, h, clock, colours } = r
  const p = seg(t, clock.gone - 0.2, clock.end)
  if (p <= 0) return
  for (let k = 0; k < 10; k++) {
    const q = seg(p, 0.12 * chance(r, k + 620), 0.72 + 0.28 * chance(r, k + 630))
    if (q <= 0 || q >= 1) continue
    const a = ((k + 2.2 * chance(r, k + 610)) / 10) * Math.PI * 2
    const d = 0.55 + 0.4 * chance(r, k + 640) + 0.3 * cubicOut(q)
    const size = Math.min(w, h) * (0.008 + 0.024 * chance(r, k + 650) ** 2) * Math.min(1, q * 8) * (1 - q * q)
    const tail = -size * (1 + 3.2 * (1 - q))
    g.save()
    g.translate(s.x + Math.cos(a) * d * w * 0.5, s.y + Math.sin(a) * d * h * 0.52)
    g.rotate(Math.atan2(Math.sin(a) * h, Math.cos(a) * w))
    g.beginPath()
    g.moveTo(size, 0)
    g.quadraticCurveTo(size * 0.7, size * 0.85, 0, size * 0.7)
    g.lineTo(tail, 0)
    g.lineTo(0, -size * 0.7)
    g.quadraticCurveTo(size * 0.7, -size * 0.85, size, 0)
    g.closePath()
    g.lineJoin = 'round'
    g.strokeStyle = colours.ink
    g.lineWidth = size * 0.5
    g.stroke()
    g.fillStyle = k % 3 ? colours.ink : colours.band
    g.fill()
    g.restore()
  }
}

/** The whole picture at one moment. */
function paint(r: Rig, t: number) {
  const { g, w, h, o, clock, colours, dots } = r
  g.clearRect(0, 0, w, h)
  if (t <= 0 || t >= clock.end) return

  const min = Math.min(w, h)
  const unit = h / 720
  const word = r.letters.length > 0
  const since = t - clock.hit
  // In the still nothing moves, the ink included.
  const tick = Math.floor((t > clock.still && since < 0 ? clock.still : t) * INK_RATE)

  // It leans towards the press, dives into it, and bursts back out towards the middle.
  let x: number
  let y: number
  if (t < clock.still) {
    const lean = 0.3 * cubicOut(seg(t, 0, clock.gathered))
    const dive = lean + (1 - lean) * seg(t, clock.swell, clock.still) ** 2
    x = lerp(w / 2, r.x, dive)
    y = lerp(h / 2, r.y, dive)
  } else {
    const back = (word ? 1 : 0.8) * cubicOut(seg(since, 0, 0.2))
    x = lerp(r.x, w / 2, back)
    y = lerp(r.y, h / 2, back)
  }
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y))
  /** At this radius even the notches are past the farthest corner. */
  const full = far / NOTCH
  const spark = min * 0.042

  const page: Star = { x, y, tip: 0, body: 0, turn: 0, wide: 1, tall: 1 }
  let bandTip = spark
  let bandBody = spark
  if (t < clock.still) {
    const hang = min * o.size * 0.925
    const swell = 1 + 0.09 * cubicOut(seg(t, clock.swell, clock.dive))
    page.tip = lerp(full, hang, cubicOut(seg(t, 0, clock.gathered + 0.06))) * swell * (1 - cubicIn(seg(t, clock.dive, clock.still)))
    page.body = lerp(full, hang, cubicOut(seg(t, 0, clock.gathered))) * swell * (1 - cubicIn(seg(t, clock.dive, clock.still - 0.015)))
    page.turn = 0.5 * cubicIn(seg(t, clock.swell, clock.still))
  } else if (since <= 0) {
    // Shut, and still shut on the very frame it goes off: with no freeze that is the frame the route swaps on.
    page.turn = 0.5
  } else {
    const big = min * o.size * (word ? 1.175 : 1)
    const tuck = cubicOut(seg(t, clock.tuck, clock.open))
    const opening = seg(t, clock.open, clock.gone)
    const tip = big * Math.max(0.1, backOut(seg(since, 0, 0.19), 3.6)) * (1 - 0.2 * tuck)
    const body = Math.max(tip * 0.5, big * Math.max(0.1, backOut(seg(since, 0.03, 0.26), 2.2)) * (1 - 0.1 * tuck))
    const wobble = Math.sin(since * 24) * 0.07 * Math.exp(-since * 8)
    page.turn = 0.5 * (1 - cubicOut(seg(since, 0, 0.24)))
    page.wide = 1 + wobble
    page.tall = 1 - wobble
    if (word) {
      // Solid behind the lettering, which needs something to be read against. The page opens through it.
      page.tip = full * opening ** 1.35
      page.body = full * opening ** 2.1
      bandTip = tip * (1 + 0.25 * opening) + page.tip * 1.12
      bandBody = body * (1 + 0.25 * opening) + page.body * 1.2
    } else {
      page.tip = lerp(tip, full, opening ** 1.5)
      page.body = lerp(body, full, opening ** 2.2)
    }
  }
  if (!word || t < clock.still) {
    bandTip = Math.max(spark, page.tip * BAND)
    bandBody = Math.max(spark, page.body * BAND)
  }

  if (t < clock.gone) {
    const jolt = since < 0 ? 0 : 26 * unit * o.shake * Math.exp(-since * 13)
    const f = Math.floor(t * 40)
    /** Drawn this far past every edge, so a jolt never shows the page behind. */
    const spill = 40 * Math.max(1, unit * o.shake)
    g.save()
    g.translate((chance(r, f + 900) - 0.5) * 2 * jolt, (chance(r, f + 950) - 0.5) * 2 * jolt)

    // Everything lands inside this: the whole screen, with the page's star cut out of it.
    const mask = new Path2D()
    mask.rect(-spill, -spill, w + spill * 2, h + spill * 2)
    const rim = page.tip > 1 ? outline(r, page, tick, 9) : null
    if (rim) mask.addPath(rim)
    g.save()
    g.clip(mask, 'evenodd')

    g.fillStyle = colours.ground
    g.fillRect(-spill, -spill, w + spill * 2, h + spill * 2)
    g.drawImage(dots.ground, -spill, -spill, w + spill * 2, h + spill * 2)

    // On the way in and at the hit. Never while there is a page in the star to look at.
    const rush = 0.75 * Math.sin(Math.PI * seg(t, 0.02, clock.gathered))
    const gather = cubicOut(seg(t, clock.dive, clock.still)) * (1 - seg(since, 0.04, 0.2))
    speedLines(r, page, tick, Math.max(bandTip * 1.25, min * 0.17), far * 1.1, Math.max(rush, gather))

    if (since > 0) {
      const thrown = 1 - Math.pow(1 - seg(since, 0.02, 0.42), 4)
      SMOKE.slice(0, Math.round(o.smoke)).forEach(([a, d, size], k) => {
        const faded = 1 - Math.pow(seg(t, clock.hit + 0.2 + k * 0.02, clock.open + 0.08), 1.6)
        const out = min * d * (o.size / 0.4) * thrown * (1 + 0.25 * Math.max(0, since - 0.2))
        cloud(r, x + Math.cos(a) * out * 1.22, y + Math.sin(a) * out * 0.86, min * size * (0.4 + 0.6 * thrown) * faded, k, tick)
      })
    }

    const band: Star = { ...page, tip: bandTip, body: bandBody }
    const drop = 13 * unit * seg(bandTip, 0, min * 0.3)
    g.strokeStyle = g.fillStyle = colours.ink
    g.fill(outline(r, band, tick, 2, drop, drop * 1.2))
    const star = outline(r, band, tick, 2)
    g.fillStyle = colours.band
    g.fill(star)
    g.save()
    g.clip(star)
    g.drawImage(dots.band, -spill, -spill, w + spill * 2, h + spill * 2)
    g.restore()
    g.lineWidth = Math.max(3, 9 * seg(bandBody, 0, min * 0.3)) * unit
    g.stroke(star)
    if (rim) {
      // Half of this is outside the mask.
      g.lineWidth = 18 * unit * seg(page.body, 0, min * 0.24)
      g.stroke(rim)
    }
    g.restore()
    if (since > 0) lettering(r, t)
    g.restore()
  }
  flecks(r, t, page)
}

export const BangTransition = createTransition<BangOptions>({
  timeout: 6000,
  defaults: DEFAULTS,

  overlay: (o) => (
    <div className={`bang ${o.palette === 'custom' ? '' : `bang-${o.palette}`}`}>
      <canvas aria-hidden />
    </div>
  ),

  setup: (overlay, options) => {
    document.addEventListener(
      'click',
      (e) => {
        let { clientX: x, clientY: y } = e
        if (e.detail === 0 && e.target instanceof Element) {
          // Pressed with the keyboard, so there is no pointer: the middle of the link will do.
          const box = e.target.getBoundingClientRect()
          x = box.x + box.width / 2
          y = box.y + box.height / 2
        }
        pointer = { x: gsap.utils.clamp(0, 1, x / window.innerWidth), y: gsap.utils.clamp(0, 1, y / window.innerHeight) }
      },
      { capture: true, passive: true },
    )
    // Prints the dots while nothing is happening, so the first press does not wait for them.
    const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200))
    idle(() => {
      if (!rig) prepare(overlay, options)
    })
  },

  leave: ({ overlay, options, done }) => {
    rig = prepare(overlay, options)
    if (!rig) {
      done()
      return
    }
    const r = rig
    const v = { t: 0 }
    // One clock at a steady rate. All the easing is in paint().
    const tl = gsap.timeline({ onUpdate: () => paint(r, v.t), onComplete: done })
    tl.to(v, { t: r.clock.still, duration: r.clock.still, ease: 'none' })
    tl.timeScale(options.speed)
    return () => tl.kill()
  },

  enter: ({ overlay, options, done }) => {
    rig ??= prepare(overlay, options)
    if (!rig) {
      done()
      return
    }
    const r = rig
    const { still, end } = r.clock
    const v = { t: still }
    paint(r, still)
    const tl = gsap.timeline({
      onUpdate: () => paint(r, v.t),
      onComplete: () => {
        r.g.clearRect(0, 0, r.w, r.h)
        done()
      },
    })
    tl.to(v, { t: end, duration: end - still, ease: 'none' })
    tl.timeScale(options.speed)
    return () => tl.kill()
  },
})
