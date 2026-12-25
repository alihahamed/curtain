'use client'

import { Suspense } from 'react'
import { FolderTransition, type FolderOptions } from '@/components/folder'
import { usePreviewOptions } from '@/components/site/preview-options'

/** The paths here are the preview's own, so the tabs are named after the shop's pages instead. */
const label = (path: string) => (path.endsWith('/b') ? 'Rooms' : 'Lamps')

function Frame({ children }: { children: React.ReactNode }) {
  const options = usePreviewOptions() as Partial<FolderOptions>
  return (
    <FolderTransition label={label} {...options}>
      {children}
    </FolderTransition>
  )
}

/** Bare frame — no site chrome, so the transition is the only thing moving. */
export default function FolderPreviewLayout({ children }: LayoutProps<'/preview/folder'>) {
  return (
    <Suspense>
      <Frame>{children}</Frame>
    </Suspense>
  )
}
