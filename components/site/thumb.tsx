'use client'

import { useEffect, useRef, useState } from 'react'
import { thumbs } from '@/lib/thumbs'

/** Someone paying for every megabyte gets the still. Chrome and Android only; nobody else says. */
const saving = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData

/**
 * A transition's thumbnail: a film of it going there and back, for as long as
 * it is on screen (scripts/record-thumbs.mjs). The still under it is a frame of
 * that film, and playing starts from the same frame, so one becomes the other
 * without a cut. No two films are the same length, so the cards never turn
 * together. Under reduced motion there is only the still.
 *
 * The still is lazy, so the one for the other theme is never fetched. The film
 * has no address until it is on screen, and then gets the smaller of its two
 * sizes unless the screen would show the difference.
 */
function Film({ slug, theme, wide, className }: { slug: string; theme: 'dark' | 'light'; wide?: boolean; className: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [rolling, setRolling] = useState(false)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || saving()) return
    const el = video.current!
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return el.pause()
      if (!el.src) {
        const large = e.boundingClientRect.width * devicePixelRatio > 900 && (wide || innerWidth > 640)
        el.src = `/thumbs/${slug}-${theme}${large ? '' : '-sm'}.mp4`
        el.currentTime = thumbs[slug].pose / 1000
      }
      el.play().catch(() => {}) // scrolled past before it began
    })
    io.observe(el)
    return () => io.disconnect()
  }, [slug, theme, wide])

  return (
    <div className={`absolute inset-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already the size and format it should be */}
      <img src={`/thumbs/${slug}-${theme}.webp`} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      <video
        ref={video}
        muted
        playsInline
        loop
        preload="none"
        tabIndex={-1}
        aria-hidden="true"
        onPlaying={() => setRolling(true)}
        className={`absolute inset-0 size-full object-cover ${rolling ? '' : 'opacity-0'}`}
      />
    </div>
  )
}

/** One film for each theme, and the stylesheet picks. Under both, something to look at until the still arrives. */
export function Thumb({ slug, wide }: { slug: string; wide?: boolean }) {
  return (
    <>
      <span aria-hidden="true" className="skeleton absolute inset-0" />
      <Film slug={slug} theme="dark" wide={wide} className="hidden dark:block" />
      <Film slug={slug} theme="light" wide={wide} className="dark:hidden" />
    </>
  )
}
