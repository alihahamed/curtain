'use client'

import { useEffect, useRef, useState } from 'react'
import DriftWall from '@/components/DriftWall'
import { BouncyAccordion } from '@/components/motion/bouncy-accordion'
import ShinyButton from '@/components/pixel-perfect/shiny-button'
import { SITE } from '@/lib/transitions'

// Prefilled so the post reads well on its own; the cursor lands after it for their own words.
const X_POST = `https://x.com/intent/post?text=${encodeURIComponent(
  `My page transitions finally have some personality. Built with Curtain by @AhmedAli8177\n\n${SITE}\n\n`,
)}`

const unknowns = Array.from({ length: 15 }, () => ({ glyph: '?' }))

/**
 * A wall of question-mark tiles drifting behind the ask: the testimonials that
 * are not here yet. Decorative only, so it is inert, hidden from assistive
 * tech, faded top and bottom, and mounted only while near the viewport so its
 * animation loop is not running the rest of the time.
 */
function UnknownWall() {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '20% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} aria-hidden="true" inert className="unknown-wall pointer-events-none absolute top-1/2 left-1/2 h-[680px] w-[min(100vw,72rem)] -translate-x-1/2 -translate-y-1/2">
      {near && (
        <DriftWall
          items={unknowns}
          columns={6}
          tileWidth={150}
          tileHeight={150}
          gap={16}
          radius={16}
          speed={26}
          turn={0}
          tilt={14}
          parallax={0}
          dim={1}
          overlayColor="#000"
          fade={0.35}
        />
      )}
    </div>
  )
}

/** The ask, in place of testimonials we do not have yet: an empty seat with a way to fill it. */
export function Testimonial() {
  return (
    <section data-reveal className="relative mx-auto mt-28 w-full max-w-[46rem] px-4 text-center sm:mt-40">
      <UnknownWall />
      <div className="relative z-10 px-6 py-16 sm:px-12">
        <h2 className="font-heading text-[clamp(2.25rem,1.4rem+3.6vw,4rem)] leading-[1.02] tracking-[-0.02em] text-balance">
          Your words could sit right here.
        </h2>
        <p className="mx-auto mt-4 max-w-[34ch] text-foreground/65">
          Built something with Curtain? Tell us and it lands on this page.
        </p>
        <ShinyButton asChild size="lg" wrapperClassName="mt-8 rounded-[10px] border-transparent" className="h-11 gap-2 rounded-[10px] bg-foreground px-5 text-[15px] text-background hover:bg-foreground">
          <a href={X_POST} target="_blank" rel="noopener" aria-label="Post it on X">
            Post it on
            <span aria-hidden="true" className="brand-mark size-4" style={{ '--mark': 'url(/brands/x.svg)' } as React.CSSProperties} />
          </a>
        </ShinyButton>
      </div>
    </section>
  )
}

/**
 * Brand marks from simple-icons (CC0), drawn through a CSS mask in each
 * brand's own colour. Next.js is monochrome, so it takes the foreground.
 */
const tools = [
  { name: 'Next.js', href: 'https://nextjs.org', icon: '/brands/nextjs.svg', colour: 'var(--foreground)' },
  { name: 'GSAP', href: 'https://gsap.com', icon: '/brands/gsap.svg', colour: '#88ce02' },
  { name: 'Tailwind CSS', href: 'https://tailwindcss.com', icon: '/brands/tailwind.svg', colour: '#06b6d4' },
]

/** The label on a dashed rule, in sentence case (design.md: no caps labels). */
function RuleLabel({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-4 text-sm text-foreground/50">
      <span className="h-px flex-1 border-t border-dashed border-foreground/20" />
      {children}
      <span className="h-px flex-1 border-t border-dashed border-foreground/20" />
    </div>
  )
}

export function ToolStack() {
  return (
    <section data-reveal className="mx-auto w-full max-w-[44rem] px-4">
      <RuleLabel>Built on</RuleLabel>
      <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-5">
        {tools.map((t) => (
          <li key={t.name}>
            <a href={t.href} target="_blank" rel="noopener" className="tool flex items-center gap-2.5 font-heading text-[clamp(1.1rem,1rem+0.5vw,1.4rem)] text-foreground/45">
              <span aria-hidden="true" className="brand-mark size-[1.25em] shrink-0" style={{ '--mark': `url(${t.icon})`, backgroundColor: t.colour } as React.CSSProperties} />
              {t.name}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-10 border-t border-dashed border-foreground/20" />
    </section>
  )
}

const faqs: { q: string; a: string }[] = [
  {
    q: 'How do I add one?',
    a: 'Add it with the shadcn CLI, then wrap the children of your root layout in it.',
  },
  {
    q: 'Do I have to change my links?',
    a: 'No. A normal click on a link to another page of your site plays the transition. New tabs, downloads, links to other sites and links within the page work as they always did.',
  },
  {
    q: 'What happens with reduced motion?',
    a: 'If someone has asked their system for less motion, nothing plays and the page changes at once. You don’t have to turn this on.',
  },
  {
    q: 'Which browsers does it work in?',
    a: 'Chrome 111, Safari 18, Firefox 144 and anything newer play all of them. In an older browser the native ones are skipped and the page simply changes.',
  },
  {
    q: 'Does it slow navigation down?',
    a: 'The overlay ones do, a little. They cover the old page before asking for the next, which takes between half a second and 1.6 seconds. The native ones start loading on the click and add 1 to 2.5 KB, so use those in an app.',
  },
  {
    q: 'Can I change the colours and timing?',
    a: 'Yes. Every transition has a speed, and its own page shows the rest with a live preview. Colours are palettes, or your own CSS variables.',
  },
  {
    q: 'Are back and forward animated?',
    a: 'No. The page changes straight away, with either kind.',
  },
  {
    q: 'Can I use two at once?',
    a: 'Install as many as you like, but only one should wrap your layout at a time.',
  },
]

export function Faq() {
  return (
    <section data-reveal className="mx-auto w-full max-w-[58rem] px-4">
      <h2 className="text-center font-heading text-[clamp(2rem,1.3rem+2.8vw,3.5rem)] leading-[1.05] tracking-[-0.015em]">
        Before you ask
      </h2>
      <BouncyAccordion
        className="mt-14"
        defaultValue="0"
        items={faqs.map((f, i) => ({ id: String(i), title: f.q, description: f.a }))}
        classNames={{
          trigger: 'min-h-[64px] gap-4 px-5 sm:min-h-[72px] sm:gap-6 sm:px-7',
          title: 'whitespace-normal text-[clamp(1rem,0.95rem+0.3vw,1.125rem)]',
          chevron: 'size-7 [&>svg]:size-5',
          description: 'sm:px-2 sm:pb-2 text-[clamp(0.95rem,0.9rem+0.25vw,1.0625rem)] leading-7 text-pretty',
        }}
      />
    </section>
  )
}
