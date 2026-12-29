'use client'

import { useEffect, useRef, useState } from 'react'

export type DocsGroup = { title: string; links: [id: string, title: string][] }

/**
 * What is on the docs page, and where in it the reader is. Beside the words on
 * a wide screen; on a narrow one a single row under the nav that keeps the
 * current section in view.
 */
export function DocsIndex({ groups }: { groups: DocsGroup[] }) {
  const root = useRef<HTMLElement>(null)
  const [reading, setReading] = useState(groups[0].links[0][0])

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setReading(e.target.id)),
      // A thin band a quarter of the way down: whichever section crosses it is the one being read.
      { rootMargin: '-25% 0px -74% 0px' },
    )
    document.querySelectorAll('main section[id]').forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  // Sideways only, and only the row itself: scrollIntoView would move the page too.
  useEffect(() => {
    const row = root.current
    const link = row?.querySelector<HTMLElement>('[aria-current]')
    if (row && link && row.scrollWidth > row.clientWidth) row.scrollTo({ left: link.offsetLeft - row.clientWidth / 2 + link.offsetWidth / 2, behavior: 'smooth' })
  }, [reading])

  return (
    <nav
      ref={root}
      aria-label="On this page"
      className="no-scrollbar sticky top-0 z-20 -mx-6 flex gap-5 overflow-x-auto border-b border-border bg-background px-6 pt-[76px] text-[14px] whitespace-nowrap lg:top-28 lg:mx-0 lg:block lg:max-h-[calc(100dvh-9rem)] lg:space-y-7 lg:self-start lg:border-0 lg:px-0 lg:pt-0"
    >
      {groups.map((g) => (
        <div key={g.title} className="contents lg:block">
          <p className="hidden pb-1.5 text-[13px] text-foreground/40 lg:block">{g.title}</p>
          <ul className="contents lg:block">
            {g.links.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={reading === id || undefined} className="docs-link flex h-11 items-center lg:h-8">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
