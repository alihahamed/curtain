import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'
import { AutoAdvance } from '@/components/site/auto-advance'
import { PreviewProbe } from '@/components/site/preview-probe'
import { letters } from '@/lib/poster-letters'

/**
 * A demo page for the preview frames. The demo site is a theatre that does not
 * exist, called Curtain like the library, and each page is the poster for one
 * of its shows: filled to the edges, one huge thing, two or three colours, so
 * a transition always has something to cut through.
 *
 * Each poster is drawn three times: for a desktop browser, which with its own
 * bars taken off is about twice as wide as it is high, for a squarer frame, and
 * for a tall one. Whichever is in use fills the width (globals.css, .poster).
 * The whole page is one link, so a click anywhere turns the page.
 */
export function Poster({
  href,
  title,
  bg,
  ink,
  wide,
  mid,
  tall,
}: {
  href: string
  title: string
  bg: string
  ink: string
  /** Drawn in an 1800 by 900 box. Things that should run off the page may leave it; keep the last 120 clear. */
  wide: ReactNode
  /** Drawn in a 1440 by 900 box, the same way. */
  mid: ReactNode
  /** Drawn in a 900 by 1250 box. */
  tall: ReactNode
}) {
  return (
    <Link href={href} aria-label={title} className="poster relative block h-dvh overflow-hidden" style={{ background: bg, color: ink }}>
      <header className="absolute inset-x-[2.6vw] top-[2.4vw] z-10 flex items-baseline justify-between text-[clamp(9px,1.35vw,19px)]">
        <span className="font-heading text-[clamp(11px,1.7vw,24px)] font-bold">Curtain</span>
        <nav className="flex gap-[2.4vw]">
          <span>What’s on</span>
          <span>Visit</span>
          <span>Box office</span>
        </nav>
      </header>
      <svg aria-hidden="true" viewBox="0 0 1800 900" className="poster-art poster-wide">
        {wide}
      </svg>
      <svg aria-hidden="true" viewBox="0 0 1440 900" className="poster-art poster-mid">
        {mid}
      </svg>
      <svg aria-hidden="true" viewBox="0 0 900 1250" className="poster-art poster-tall">
        {tall}
      </svg>
      <Suspense>
        <AutoAdvance href={href} />
      </Suspense>
      <PreviewProbe />
    </Link>
  )
}

/** How wide a word sets, in the poster's own units. */
export const measure = (text: string, size: number, cut = letters) =>
  [...text].reduce((w, c) => w + (c === ' ' ? 170 : cut[c][0]), 0) * (size / 1000)

/**
 * A word in the poster's letters. `only` draws some of them, by position, so
 * artwork can pass in front of one letter and behind the next. `cut` is the
 * set of letters, heavy unless it is told otherwise.
 */
export function Word({ text, x, y, size, only, cut = letters }: { text: string; x: number; y: number; size: number; only?: number[]; cut?: typeof letters }) {
  const k = size / 1000
  return [...text].map((c, i) => {
    if (c === ' ' || (only && !only.includes(i))) return null
    return <path key={i} fill="currentColor" d={cut[c][1]} transform={`translate(${(x + measure(text.slice(0, i), size, cut)).toFixed(1)} ${y}) scale(${k})`} />
  })
}

/** One letter on its own, turned about the middle of its foot. For titles that things happen to. */
export function Letter({ c, x, y, size, turn = 0, fill = 'currentColor' }: { c: string; x: number; y: number; size: number; turn?: number; fill?: string }) {
  const k = size / 1000
  const mid = (letters[c][0] * k) / 2
  return <path fill={fill} d={letters[c][1]} transform={`translate(${(x + mid).toFixed(1)} ${y}) rotate(${turn}) translate(${(-mid).toFixed(1)} 0) scale(${k})`} />
}

/** Small print, set in lines so it breaks where the poster wants it to. */
export function Small({ lines, x, y, size = 20 }: { lines: string[]; x: number; y: number; size?: number }) {
  return (
    <text x={x} y={y} fontSize={size} fill="currentColor">
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i ? size * 1.4 : 0}>
          {l || ' '}
        </tspan>
      ))}
    </text>
  )
}
