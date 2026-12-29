'use client'

import { useEffect } from 'react'
import { topicAt } from '@/lib/docs'
import { createViewTransition } from '@/components/view-transition-core'

/**
 * The docs turn their own pages with the library's native core: the next sheet
 * comes up over the last one, or down when going back. Only the arriving sheet
 * is named, between the two snapshots, so the one leaving stays exactly as far
 * down as it was read.
 */
const Turn = createViewTransition({
  name: 'sheet',
  defaults: {},
  defs: null,
  duration: () => 0.6,
  prepare: (_, { from, to }) => {
    const root = document.documentElement
    root.classList.remove('sheet-in')
    root.dataset.sheet = topicAt(to) >= topicAt(from) ? 'up' : 'down'
  },
  swap: () => document.documentElement.classList.add('sheet-in'),
})

export function DocsTurn({ children }: { children: React.ReactNode }) {
  // Only from one sheet to another. Marked on the way down, before the core reads it on the way up.
  useEffect(() => {
    const mark = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (a && !a.pathname.startsWith('/docs')) a.setAttribute('data-transition-ignore', '')
    }
    document.addEventListener('click', mark, true)
    return () => document.removeEventListener('click', mark, true)
  }, [])
  return <Turn>{children}</Turn>
}
