'use client'

import { Suspense } from 'react'
import { CutoutTransition, type CutoutOptions } from '@/components/cutout'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<CutoutOptions>
  return <CutoutTransition {...options}>{children}</CutoutTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function CutoutPreviewLayout({ children }: LayoutProps<'/preview/cutout'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
