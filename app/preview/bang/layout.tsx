'use client'

import { Suspense } from 'react'
import { BangTransition, type BangOptions } from '@/components/bang'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<BangOptions>
  return <BangTransition {...options}>{children}</BangTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function BangPreviewLayout({ children }: LayoutProps<'/preview/bang'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
