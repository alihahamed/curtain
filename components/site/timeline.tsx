'use client'

import type { CSSProperties } from 'react'
import type { TransitionMeta } from '@/lib/transitions'
import type { Playback } from './use-playback'

const seconds = (ms: number) => `${Number((ms / 1000).toFixed(2))}s`

/** The shape of a curtain drawn across, and drawn back. In a 1 by 1 box. */
const RISE = 'M0 1 C.55 1 .45 0 1 0 V1 Z'
const FALL = 'M0 0 C.55 0 .45 1 1 1 H0 Z'

function Beat({ className, path, style }: { className: string; path: string; style: CSSProperties }) {
  return (
    <svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true" className={`timeline-beat ${className}`} style={style}>
      <path d={path} />
    </svg>
  )
}

/**
 * One navigation, to scale: what happens before the pages swap, and after.
 * The curve is how much of the screen has been taken, by the effect or, where
 * the pages swap first, by the new page. A sketch, not a plot; the lengths are
 * the part that is measured.
 * The line runs off the stage's own frame. At the defaults it shows the known
 * timings; once the reader has changed something, the last run it watched.
 */
export function Timeline({
  beats,
  duration,
  tuned,
  playback: { state, measured },
  onPlay,
}: Pick<TransitionMeta, 'beats' | 'duration'> & {
  tuned: boolean
  playback: Playback
  onPlay: () => void
}) {
  const before = tuned && measured && beats.before ? measured.before : beats.swapAt
  const after = tuned && measured ? measured.after : duration - beats.swapAt
  const swap = (before / (before + after)) * 100

  const head = { idle: 0, leaving: swap, entering: 100 }[state]
  const run = { idle: 0, leaving: before, entering: after }[state]

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play the transition, ${seconds(before + after)}`}
      data-state={state}
      className="timeline group block w-full text-left"
    >
      <span className="relative block h-7 text-[13px] text-foreground/65">
        {/* Flagged from the swap itself, on whichever side has the room. */}
        <span
          className="absolute inset-y-0 border-foreground/40 whitespace-nowrap"
          style={swap < 60 ? { left: `${swap}%`, borderLeftWidth: 2, paddingLeft: 8 } : { right: `${100 - swap}%`, borderRightWidth: 2, paddingRight: 8 }}
        >
          {beats.before ? 'pages swap' : 'pages swap first'}
        </span>
      </span>
      <span className="relative block h-16 overflow-hidden border-b border-foreground/25">
        {beats.before && <Beat className="timeline-before" path={RISE} style={{ left: 0, width: `${swap}%` }} />}
        <Beat className="timeline-after" path={beats.before ? FALL : RISE} style={{ left: `${swap}%`, width: `${100 - swap}%` }} />
        <span className="absolute inset-y-0 w-0.5 bg-foreground/40" style={{ left: `${swap}%`, translate: swap < 60 ? undefined : '-100% 0' }} />
        <span className="timeline-head" style={{ translate: `${head}% 0`, transitionDuration: `${run}ms, 200ms` }} />
      </span>
      <span className="mt-2.5 flex justify-between gap-6 text-[14px] leading-snug text-foreground/85">
        {beats.before && (
          <span className="max-w-[48%] text-pretty">
            {beats.before}
            <span className="block text-[13px] tabular-nums text-foreground/60">{seconds(before)}</span>
          </span>
        )}
        <span className={`max-w-[48%] text-pretty ${beats.before ? 'text-right' : ''}`}>
          {beats.after}
          <span className="block text-[13px] tabular-nums text-foreground/60">{seconds(after)}</span>
        </span>
      </span>
    </button>
  )
}
