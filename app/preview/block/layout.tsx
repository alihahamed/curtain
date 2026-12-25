'use client'

import { Suspense } from 'react'
import { BlockTransition, type BlockOptions } from '@/components/block'
import { usePreviewOptions } from '@/components/site/preview-options'

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<BlockOptions>
  return <BlockTransition {...options}>{children}</BlockTransition>
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function BlockPreviewLayout({ children }: LayoutProps<'/preview/block'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
