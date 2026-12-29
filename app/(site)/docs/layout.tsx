import { DocsFrame } from '@/components/site/docs-frame'
import { DocsTurn } from '@/components/site/docs-turn'

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsTurn>
      <DocsFrame>{children}</DocsFrame>
    </DocsTurn>
  )
}
