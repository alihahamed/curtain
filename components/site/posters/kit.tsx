import type { ReactNode } from 'react'
import { Poster } from '@/components/site/poster'
import { lightLetters } from '@/lib/poster-letters-light'

/** The box a poster is drawn in. Each is drawn three times, once for every shape of screen. */
export type Frame = { id: string; W: number; H: number; tall: boolean }

/** A poster that lays itself out from the size of its box. */
export function Scene({ art, ...rest }: { href: string; title: string; bg: string; ink: string; art: (f: Frame) => ReactNode }) {
  return (
    <Poster
      {...rest}
      wide={art({ id: 'w', W: 1800, H: 900, tall: false })}
      mid={art({ id: 'm', W: 1440, H: 900, tall: false })}
      tall={art({ id: 't', W: 900, H: 1250, tall: true })}
    />
  )
}

/** Rectangles that must reach the edges of any screen, whatever is left over round the box. */
export const ALL = { x: -900, y: -900, width: 3600, height: 3200 }

const SPACE = 190
/** How wide a line sets at a size of 1. */
export const span = (text: string) => [...text].reduce((w, c) => w + (c === ' ' ? SPACE : lightLetters[c][0]), 0) / 1000
/** The size at which the longest of some lines fills a width. */
export const fit = (width: number, ...lines: string[]) => width / Math.max(...lines.map(span))

type Bend = (x: number, y: number) => [number, number]

/**
 * A line of the title as one path. Given a bend, the outline is cut into short
 * steps first and every point put through it, so the letters themselves fold,
 * hang or ripple, and nothing has to be filtered to look as if it did.
 */
export function outline(text: string, x: number, y: number, size: number, bend?: Bend) {
  const k = size / 1000
  let d = ''
  let pen = x
  for (const c of text) {
    if (c === ' ') {
      pen += SPACE * k
      continue
    }
    const [advance, path] = lightLetters[c]
    const left = pen
    let at = [0, 0]
    let start = [0, 0]
    const put = (px: number, py: number) => {
      const p: [number, number] = [left + px * k, y + py * k]
      const [a, b] = bend ? bend(...p) : p
      return `${+a.toFixed(1)} ${+b.toFixed(1)}`
    }
    const line = (nx: number, ny: number) => {
      const n = bend ? Math.max(1, Math.ceil((Math.hypot(nx - at[0], ny - at[1]) * k) / 10)) : 1
      for (let i = 1; i <= n; i++) d += `L${put(at[0] + ((nx - at[0]) * i) / n, at[1] + ((ny - at[1]) * i) / n)}`
      at = [nx, ny]
    }
    const curve = (qx: number, qy: number, nx: number, ny: number) => {
      if (!bend) d += `Q${put(qx, qy)} ${put(nx, ny)}`
      else {
        const n = Math.max(2, Math.ceil((Math.hypot(nx - at[0], ny - at[1]) * k) / 10))
        for (let i = 1; i <= n; i++) {
          const t = i / n
          const u = 1 - t
          d += `L${put(u * u * at[0] + 2 * u * t * qx + t * t * nx, u * u * at[1] + 2 * u * t * qy + t * t * ny)}`
        }
      }
      at = [nx, ny]
    }
    for (const [, op, rest] of path.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
      const v = (rest.match(/-?\d+/g) ?? []).map(Number)
      if (op === 'M') {
        start = at = [v[0], v[1]]
        d += `M${put(v[0], v[1])}`
        for (let i = 2; i < v.length; i += 2) line(v[i], v[i + 1])
      } else if (op === 'L') for (let i = 0; i < v.length; i += 2) line(v[i], v[i + 1])
      else if (op === 'H') v.forEach((n) => line(n, at[1]))
      else if (op === 'V') v.forEach((n) => line(at[0], n))
      else if (op === 'Q') for (let i = 0; i < v.length; i += 4) curve(v[i], v[i + 1], v[i + 2], v[i + 3])
      else {
        if (bend) line(start[0], start[1])
        d += 'Z'
        at = start
      }
    }
    pen += advance * k
  }
  return d
}

/** The points a letter is drawn with: where the curves meet, and the handles that pull them. */
export function nodes(text: string, x: number, y: number, size: number) {
  const k = size / 1000
  const on: [number, number][] = []
  const arms: [number, number, number, number, number, number][] = []
  let pen = x
  for (const c of text) {
    const [advance, path] = lightLetters[c]
    const p = (px: number, py: number): [number, number] => [Math.round(pen + px * k), Math.round(y + py * k)]
    let at = [0, 0]
    for (const [, op, rest] of path.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
      const v = (rest.match(/-?\d+/g) ?? []).map(Number)
      if (op === 'Q') {
        for (let i = 0; i < v.length; i += 4) {
          arms.push([...p(at[0], at[1]), ...p(v[i], v[i + 1]), ...p(v[i + 2], v[i + 3])])
          at = [v[i + 2], v[i + 3]]
          on.push(p(at[0], at[1]))
        }
      } else if (op === 'H') v.forEach((n) => on.push(p((at = [n, at[1]])[0], at[1])))
      else if (op === 'V') v.forEach((n) => on.push(p((at = [at[0], n])[0], at[1])))
      else for (let i = 0; i < v.length; i += 2) on.push(p((at = [v[i], v[i + 1]])[0], at[1]))
    }
    pen += advance * k
  }
  return { on, arms }
}

const GRAIN = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>',
)}`

/** A little tooth over everything, which is what holds the set together. A tile, so it is drawn once. */
export function Grain({ id, amount = 0.16 }: { id: string; amount?: number }) {
  return (
    <>
      <pattern id={`${id}-grain`} width="240" height="240" patternUnits="userSpaceOnUse">
        <image href={GRAIN} width="240" height="240" />
      </pattern>
      <rect {...ALL} fill={`url(#${id}-grain)`} opacity={amount} style={{ mixBlendMode: 'soft-light' }} />
    </>
  )
}

/** The few words a poster has besides its title. */
export function Note({ lines, x, y, f, end = false, fill = 'currentColor' }: { lines: string[]; x: number; y: number; f: Frame; end?: boolean; fill?: string }) {
  const size = f.tall ? 27 : f.W > 1500 ? 21 : 19
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={end ? 'end' : 'start'}>
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i ? size * 1.4 : 0}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

/** Blur, by name. */
export function Blur({ id, by }: { id: string; by: number }) {
  return (
    <filter id={id} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation={by} />
    </filter>
  )
}
