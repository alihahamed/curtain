import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CopyMenu } from '@/components/site/copy-menu'
import { Thumb } from '@/components/site/thumb'
import { thumbs } from '@/lib/thumbs'
import { transitions } from '@/lib/transitions'

/** A transition as a card, here and in the gallery: its film inset in a rounded window, the name and a copy control under it. */
export function Card({ slug }: { slug: string }) {
  const { name } = transitions.find((t) => t.slug === slug)!
  return (
    <div data-tile className="card rounded-[20px] border border-border bg-card p-2.5">
      <div className="relative aspect-[8/5] overflow-hidden rounded-[12px] border border-border bg-background">
        <Link href={`/transitions/${slug}`} aria-label={`Open ${name}`} className="absolute inset-0 z-10 rounded-[12px]" />
        <Thumb slug={slug} />
      </div>
      <div className="flex items-center justify-between gap-2 pt-2.5 pb-0.5 pl-1.5">
        <Link href={`/transitions/${slug}`} className="nav-item rounded-[6px] text-[15px] text-foreground">
          {name}
        </Link>
        <CopyMenu slug={slug} />
      </div>
    </div>
  )
}

/** The first six of the gallery, in its order. */
export function Bento() {
  return (
    <div data-tiles className="mx-auto grid w-full max-w-[82rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Object.keys(thumbs).slice(0, 6).map((slug) => (
        <Card key={slug} slug={slug} />
      ))}
    </div>
  )
}

const count = transitions.filter((t) => t.ready).length
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']

/** Under the grid: the way to the rest of them. */
export function AllTransitions() {
  return (
    <div className="mt-12 flex justify-center">
      <Link href="/transitions" className="see-all group flex h-11 items-center gap-2 rounded-[10px] border border-border bg-foreground/[0.06] pr-3 pl-4 text-[15px] text-foreground">
        See all {words[count] ?? count} transitions
        <ArrowRight className="see-all-arrow size-4 text-foreground/70" aria-hidden="true" />
      </Link>
    </div>
  )
}
