'use client'

import { useTheme } from 'next-themes'
import { YassineShader } from '@/components/site/yassine-shader'

/** The moving cover on the docs: an ember mosaic, kept to the right so the title has the quiet side. */
export function DocsCover() {
  const { resolvedTheme } = useTheme()
  return (
    <div aria-hidden="true" className="docs-cover pointer-events-none absolute inset-y-0 right-0 -left-6 sm:left-[14%]">
      <YassineShader
        theme={resolvedTheme === 'light' ? 'light' : 'dark'}
        background={{ dark: '#171717', light: '#faf8f3' }}
        className="absolute inset-0"
      />
    </div>
  )
}
