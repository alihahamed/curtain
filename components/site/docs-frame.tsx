'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, type ReactNode } from 'react'
import { DocsCover } from '@/components/site/docs-cover'
import { topicAt, topicHref, topics } from '@/lib/docs'

const groups = [...new Set(topics.map((t) => t.group))]

/**
 * The docs: an index on the ground, and one topic at a time on a raised sheet
 * with a moving cover. All of it stays mounted from topic to topic, so the
 * cover never starts again and the index keeps its place.
 */
export function DocsFrame({ children }: { children: ReactNode }) {
  const at = topicAt(usePathname())
  const topic = topics[at]
  const [before, after] = [topics[at - 1], topics[at + 1]]

  // On a phone the index is a row; keep the current topic in it. Sideways only.
  const row = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = row.current
    const link = el?.querySelector<HTMLElement>('[aria-current]')
    if (el && link && el.scrollWidth > el.clientWidth) el.scrollTo({ left: link.offsetLeft - el.clientWidth / 2 + link.offsetWidth / 2, behavior: 'smooth' })
  }, [at])

  return (
    <main className="mx-auto grid w-full max-w-[90rem] grid-cols-[minmax(0,1fr)] px-3 pt-[84px] pb-3 sm:px-4 sm:pb-4 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-x-5">
      <nav
        ref={row}
        aria-label="Docs"
        className="docs-nav no-scrollbar relative flex bg-background gap-1 overflow-x-auto pb-3 lg:sticky lg:top-[84px] lg:block lg:max-h-[calc(100dvh-84px)] lg:self-start lg:overflow-y-auto lg:pt-5 lg:pb-6 lg:pl-3"
      >
        {groups.map((g) => (
          <div key={g} className="contents lg:mb-6 lg:block">
            <p className="hidden pb-1.5 pl-3 text-[13px] text-foreground/50 lg:block">{g}</p>
            {topics.map(
              (t, i) =>
                t.group === g && (
                  <Link
                    key={t.slug}
                    href={topicHref(t)}
                    aria-current={i === at ? 'page' : undefined}
                    className="docs-link flex h-10 shrink-0 items-center rounded-[10px] px-3 text-[15px] whitespace-nowrap aria-[current]:bg-foreground/[0.09] lg:h-9"
                  >
                    {t.title}
                  </Link>
                ),
            )}
          </div>
        ))}
      </nav>

      <article className="docs-sheet relative min-h-[calc(100dvh-100px)] overflow-hidden rounded-[24px] border border-border bg-card">
        <header className="relative isolate flex h-[260px] items-end overflow-hidden px-6 pb-9 sm:h-[320px] sm:px-14 sm:pb-12">
          <div className="absolute inset-0 -z-10">
            <DocsCover />
          </div>
          <div>
            <h1 className="font-heading text-[clamp(2.75rem,1.8rem+3.4vw,4.75rem)] leading-none tracking-[-0.025em] text-balance">{topic.title}</h1>
            <p className="mt-4 max-w-[36ch] text-[17px] leading-snug text-foreground/80 text-pretty sm:text-[19px]">{topic.lead}</p>
          </div>
        </header>
        <div className="mx-auto max-w-[46rem] px-6 pt-10 pb-20 sm:pt-14">{children}</div>
        <nav aria-label="More docs" className="grid grid-cols-2 border-t border-border text-[15px]">
          {before ? (
            <Link href={topicHref(before)} className="docs-turn flex items-center gap-3 px-6 py-7 sm:px-14">
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              {before.title}
            </Link>
          ) : (
            <span />
          )}
          {after && (
            <Link href={topicHref(after)} className="docs-turn flex items-center justify-end gap-3 border-l border-border px-6 py-7 text-right sm:px-14">
              {after.title}
              <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </nav>
      </article>
    </main>
  )
}
