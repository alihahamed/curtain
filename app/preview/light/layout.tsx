'use client'

import { Suspense } from 'react'
import { LightTransition, type LightOptions } from '@/components/light'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<LightOptions>
  return <LightTransition {...options}>{children}</LightTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function LightPreviewLayout({ children }: LayoutProps<'/preview/light'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
