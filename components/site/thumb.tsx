'use client'

import { useEffect, useRef } from 'react'
import { thumbs } from '@/lib/thumbs'

/**
 * A transition's thumbnail: a film of it going there and back, for as long as
 * it is on screen (scripts/record-thumbs.mjs). The still under it is a frame of
 * that film, and playing starts from the same frame, so one becomes the other
 * without a cut. No two films are the same length, so the cards never turn
 * together. Under reduced motion there is only the still.
 */
function Film({ slug, theme, className }: { slug: string; theme: 'dark' | 'light'; className: string }) {
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = video.current!
    el.currentTime = thumbs[slug].pose / 1000
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {}) // scrolled past before it began
      else el.pause()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [slug])

  return (
    <video
      ref={video}
      src={`/thumbs/${slug}-${theme}.mp4`}
      poster={`/thumbs/${slug}-${theme}.webp`}
      muted
      playsInline
      loop
      preload="none"
      tabIndex={-1}
      aria-hidden="true"
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  )
}

/** One film for each theme, and the stylesheet picks. The one not shown is never on screen, so it is never loaded. */
export function Thumb({ slug }: { slug: string }) {
  return (
    <>
      <Film slug={slug} theme="dark" className="hidden dark:block" />
      <Film slug={slug} theme="light" className="dark:hidden" />
    </>
  )
}
