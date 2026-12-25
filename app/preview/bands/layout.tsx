'use client'

import { Suspense } from 'react'
import { BandsTransition, type BandsOptions } from '@/components/bands'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<BandsOptions>
  return <BandsTransition {...options}>{children}</BandsTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function BandsPreviewLayout({ children }: LayoutProps<'/preview/bands'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
