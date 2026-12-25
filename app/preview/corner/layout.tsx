'use client'

import { Suspense } from 'react'
import { CornerTransition, type CornerOptions } from '@/components/corner'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<CornerOptions>
  return <CornerTransition {...options}>{children}</CornerTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function CornerPreviewLayout({ children }: LayoutProps<'/preview/corner'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
