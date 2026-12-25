'use client'

import { Suspense } from 'react'
import { SwingTransition, type SwingOptions } from '@/components/swing'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<SwingOptions>
  return <SwingTransition {...options}>{children}</SwingTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function SwingPreviewLayout({ children }: LayoutProps<'/preview/swing'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
