'use client'

import { Suspense } from 'react'
import { BurstTransition, type BurstOptions } from '@/components/burst'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<BurstOptions>
  return <BurstTransition {...options}>{children}</BurstTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function BurstPreviewLayout({ children }: LayoutProps<'/preview/burst'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
