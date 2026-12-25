import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'
import { AutoAdvance } from '@/components/site/auto-advance'
import { PreviewProbe } from '@/components/site/preview-probe'

/**
 * A demo page for the preview frames. The demo site is a theatre that does not
 * exist, called Curtain like the library, and each page is the poster for one
 * of its shows. They are laid out in posters/, from the parts in posters/kit.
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
