'use client'

import { useTheme } from 'next-themes'
import { ZhangxiaShader } from '@/components/site/zhangxia-shader'

/** The listing page's field: behind the title, and faded out before the cards, which have colours of their own. */
export function ListingField() {
  const { resolvedTheme } = useTheme()
  return (
    <div aria-hidden="true" className="listing-field pointer-events-none absolute inset-x-0 top-0 h-[21rem]">
      <ZhangxiaShader
        theme={resolvedTheme === 'light' ? 'light' : 'dark'}
        background={{ dark: '#0a0a0a', light: '#f4f1ea' }}
        className="absolute inset-0"
      />
    </div>
  )
}
