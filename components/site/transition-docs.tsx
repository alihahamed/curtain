'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CodeBlock, CopyButton } from '@/components/site/code-block'
import { install } from '@/components/site/copy-menu'
import type { Values } from '@/components/site/customize'
import { PropRow } from '@/components/site/prop-row'
import type { TransitionMeta } from '@/lib/transitions'
import { liveUsage } from '@/lib/usage'

const SECTIONS = [
  ['add', 'Add it'],
  ['use', 'Use it'],
  ['tune', 'Make it yours'],
  ['how', 'How it works'],
  ['notes', 'Worth knowing'],
] as const

type Id = (typeof SECTIONS)[number][0]

/** `docs-in` is what the drawer staggers on when it opens. */
function Section({ id, aside, children }: { id: Id; aside?: ReactNode; children: ReactNode }) {
  const i = SECTIONS.findIndex(([s]) => s === id)
  return (
    <section id={id} className="docs-in scroll-mt-20 pt-14 first-of-type:pt-8" style={{ '--i': i + 1 } as CSSProperties}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-heading text-[22px] leading-tight tracking-[-0.01em] text-foreground">{SECTIONS[i][1]}</h2>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Which section is under the links, so the reader always knows where they are. */
function useReading() {
  const root = useRef<HTMLDivElement>(null)
  const [reading, setReading] = useState<Id>('add')
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setReading(e.target.id as Id)),
      // A thin band a third of the way down: whichever section crosses it is the one being read.
      { rootMargin: '-30% 0px -69% 0px' },
    )
    root.current?.querySelectorAll('section[id]').forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])
  return { root, reading }
}

const prose = 'max-w-[60ch] text-[15px] leading-[1.65] text-pretty'

/** A note opens with its point; the rest is the reasoning, a shade quieter. */
function Note({ children }: { children: string }) {
  const cut = children.match(/^.*?(?:[.:] | (?=— ))/)?.[0].length ?? children.length
  return (
    <li className={`${prose} text-foreground/65`}>
      <span className="text-foreground">{children.slice(0, cut)}</span>
      {children.slice(cut)}
    </li>
  )
}

/**
 * Everything written about one transition. The props are the controls: turning
 * one replays the stage and rewrites the snippet, so what gets copied is what
 * was just watched.
 */
export function TransitionDocs({
  t,
  values,
  onChange,
  onReset,
  timeline,
}: {
  t: TransitionMeta
  values: Values
  onChange: (next: Values) => void
  onReset: () => void
  timeline: ReactNode
}) {
  const { root, reading } = useReading()
  const { code, lit, css } = liveUsage(t, values)
  const tuned = lit.length > 0 || css !== null
  const version = [lit.length > 0 || !css ? code : '', css ? `/* transitions.css */\n${css}` : ''].filter(Boolean).join('\n\n')

  const set = (key: string) => (v: string | number) => onChange({ ...values, [key]: v })
  const colours = t.controls.filter((c) => c.kind === 'color')

  return (
    <div ref={root} className="mt-8 pb-24">
      <nav
        aria-label="On this page"
        className="docs-in sticky top-0 z-10 -mx-6 flex h-14 items-center justify-between gap-3 border-b border-border bg-background px-6 sm:-mx-9 sm:px-9"
        style={{ '--i': 1 } as CSSProperties}
      >
        <div className="no-scrollbar flex h-full gap-4 overflow-x-auto text-[13px] whitespace-nowrap">
          {SECTIONS.map(([id, title]) => (
            <a key={id} href={`#${id}`} aria-current={reading === id || undefined} className="docs-link flex h-full items-center">
              {title}
            </a>
          ))}
        </div>
        {tuned && (
          <CopyButton text={version} label="Copy your version" className="flex h-8 items-center gap-2 rounded-[8px] bg-foreground/[0.08] px-3 text-[13px] whitespace-nowrap">
            Copy yours
          </CopyButton>
        )}
      </nav>

      <Section id="add">
        <CodeBlock code={install('npx', t.slug)} label="Terminal" />
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[14px] text-foreground/65">
          {t.dependencies.length ? 'pulls in' : 'pulls in nothing else'}
          {t.dependencies.map((d) => (
            <span key={d} className="rounded-full border border-border px-2.5 py-1 text-[13px] text-foreground/80">
              {d}
            </span>
          ))}
        </div>
        {t.requires && <p className={`${prose} mt-3 text-foreground/75`}>Needs {t.requires[0].toLowerCase() + t.requires.slice(1)}</p>}
      </Section>

      <Section id="use">
        <CodeBlock code={code} label="app/layout.tsx" lit={lit} />
        {css && (
          <div className="mt-3">
            <CodeBlock code={css} label="components/transitions.css" />
          </div>
        )}
      </Section>

      <Section
        id="tune"
        aside={
          tuned && (
            <button type="button" onClick={onReset} className="footer-link relative text-[14px] text-foreground/65 before:absolute before:-inset-2.5 before:content-['']">
              Reset all
            </button>
          )
        }
      >
        <p className={`${prose} text-foreground/75`}>Change a prop and the stage plays it back. The code above keeps up.</p>
        <ul className="mt-2">
          {t.props.map((p) => {
            const control = t.controls.find((c) => c.key === p.name)
            return (
              <PropRow key={p.name} prop={p} control={control} value={values[p.name]} swatches={t.swatches} onChange={set(p.name)} />
            )
          })}
          {colours.map((c) => (
            <PropRow
              key={c.key}
              prop={{ name: c.label, type: `CSS variable ${c.cssVar}`, def: c.def, description: `Colour of ${c.label.toLowerCase()}, set in transitions.css.` }}
              control={c}
              value={values[c.key]}
              onChange={set(c.key)}
            />
          ))}
        </ul>
      </Section>

      <Section id="how">
        {timeline}
        <div className="mt-7 space-y-4">
          {t.description.split('\n\n').map((para) => (
            <p key={para} className={`${prose} text-foreground/80`}>
              {para}
            </p>
          ))}
        </div>
      </Section>

      <Section id="notes">
        <ul className="space-y-4">
          {t.notes.map((note) => (
            <Note key={note}>{note}</Note>
          ))}
        </ul>
      </Section>
    </div>
  )
}
