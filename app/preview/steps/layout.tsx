'use client'

import { Suspense } from 'react'
import { StepsTransition, type StepsOptions } from '@/components/steps'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<StepsOptions>
  return <StepsTransition {...options}>{children}</StepsTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function StepsPreviewLayout({ children }: LayoutProps<'/preview/steps'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
