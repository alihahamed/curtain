'use client'

import { Plus } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { CodeBlock, CopyButton } from '@/components/site/code-block'
import { defaultsOf, type Values } from '@/components/site/customize'
import { InstallCommand } from '@/components/site/install-command'
import { PropRow } from '@/components/site/prop-row'
import type { TransitionMeta } from '@/lib/transitions'
import { liveUsage } from '@/lib/usage'

const SECTIONS = [
  ['add', 'Add it', 'One command. The files land in your project and are yours to edit.'],
  ['use', 'Use it', 'The bright lines are what you add. The rest is your layout already.'],
  ['tune', 'Make it yours', 'Start from a look, or change one thing. The stage plays it back.'],
  ['how', 'How it works', 'One navigation, start to finish.'],
  ['notes', 'Worth knowing', 'Before you ship it.'],
] as const

type Id = (typeof SECTIONS)[number][0]

/**
 * Three levels and no more: the title, one quiet line under it, then the thing
 * itself. A rule across the whole panel closes each section. `docs-in` is what
 * the drawer staggers on when it opens.
 */
function Section({ id, aside, children }: { id: Id; aside?: ReactNode; children: ReactNode }) {
  const i = SECTIONS.findIndex(([s]) => s === id)
  const [, title, sub] = SECTIONS[i]
  return (
    <section
      id={id}
      className="docs-in -mx-6 scroll-mt-14 border-b border-border px-6 py-16 last:border-0 sm:-mx-9 sm:px-9"
      style={{ '--i': i + 1 } as CSSProperties}
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-heading text-[30px] leading-none font-semibold tracking-[-0.02em] text-foreground">{title}</h2>
        {aside}
      </div>
      <p className="mt-3 text-[15px] leading-normal text-foreground/50 text-pretty">{sub}</p>
      <div className="mt-8">{children}</div>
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

/**
 * The snippet grows as props are added, and it sits above the controls that
 * add them. Scrolls by the same amount in the same frame, so whatever is under
 * the pointer stays under it.
 */
function useSteady(root: RefObject<HTMLDivElement | null>, code: string) {
  const height = useRef(0)
  // Kept current through anything else that resizes it, opening the panel included.
  // It reports after layout, so the effect below still sees the height from before.
  useEffect(() => {
    const above = root.current?.querySelector<HTMLElement>('#use')
    if (!above) return
    const watch = new ResizeObserver(() => {
      height.current = above.offsetHeight
    })
    watch.observe(above)
    return () => watch.disconnect()
  }, [root])
  useLayoutEffect(() => {
    const above = root.current?.querySelector<HTMLElement>('#use')
    const panel = root.current?.closest('aside')
    if (!above || !panel) return
    const grew = above.offsetHeight - height.current
    // Only when the controls are what is being looked at, not the snippet itself.
    if (height.current === 0 || !grew || above.getBoundingClientRect().bottom - grew > panel.clientHeight * 0.75) return
    height.current = above.offsetHeight
    panel.scrollBy({ top: grew, behavior: 'instant' })
  }, [root, code])
}

/** A label and the few things it covers, for facts that do not need a sentence. */
function Fact({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="flex items-baseline gap-4">
      <dt className="w-20 shrink-0 text-[14px] text-foreground/50">{label}</dt>
      <dd className="flex flex-wrap gap-x-4 gap-y-1.5 text-[15px] text-foreground">
        {items.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </dd>
    </div>
  )
}

/** The point, always in view, with its reasoning one click behind it. */
function Fold({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return (
    <details className="fold">
      <summary className="group flex min-h-14 items-center justify-between gap-6 py-3.5 text-[16px] leading-snug text-foreground/90 hover:text-foreground">
        <span className="text-pretty">{summary}</span>
        <Plus aria-hidden="true" className="fold-mark size-4 shrink-0 text-foreground/50 group-hover:text-foreground" />
      </summary>
      <div className="max-w-[58ch] space-y-3.5 pb-6 text-[14.5px] leading-[1.65] text-foreground/60 text-pretty">{children}</div>
    </details>
  )
}

/** Whole settings to start from. The one in force is filled, until something is changed. */
function Looks({ t, values, onChange }: { t: TransitionMeta; values: Values; onChange: (next: Values) => void }) {
  const defaults = defaultsOf(t.controls)
  return (
    <div role="group" aria-label="Looks" className="mb-6 flex flex-wrap gap-2">
      {[{ name: 'As it comes', values: {} }, ...t.looks].map((look) => {
        const next: Values = { ...defaults, ...look.values }
        const on = t.controls.every((c) => values[c.key] === next[c.key])
        return (
          <button
            key={look.name}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(next)}
            className={`look h-11 rounded-[12px] px-4 text-[15px] ${on ? 'bg-foreground text-background' : 'bg-foreground/[0.07] text-foreground/80 hover:bg-foreground/[0.13] hover:text-foreground'}`}
          >
            {look.name}
          </button>
        )
      })}
    </div>
  )
}

const FROM_CODE = `import { useTransitionRouter } from 'next-transition-router'

const router = useTransitionRouter()
router.push('/work')`

/** Splits a note at the end of its point. A tail too short to be worth a click stays on the line. */
function splitNote(note: string) {
  const cut = note.match(/^.*?(?:[.:] | (?=— ))/)?.[0].length ?? note.length
  const rest = note.slice(cut)
  if (rest.length < 60) return { point: note, rest: '' }
  return { point: note.slice(0, cut).trim().replace(/[.:]$/, ''), rest: rest.replace(/^— /, '').replace(/^./, (c) => c.toUpperCase()) }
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
  const { code, lit, own, css } = liveUsage(t, values)
  const tuned = lit.length > 0 || css !== null
  useSteady(root, `${code}${css}`)
  const version = [lit.length > 0 || !css ? code : '', css ? `/* transitions.css */\n${css}` : ''].filter(Boolean).join('\n\n')

  const set = (key: string) => (v: string | number) => onChange({ ...values, [key]: v })
  const controlOf = (name: string) => t.controls.find((c) => c.key === name)
  const isPreset = (name: string) => {
    const c = controlOf(name)
    return c?.kind === 'select' && !!t.swatches?.some((s) => c.options.includes(s.name))
  }
  // Colour first, since it is what people reach for; then the knobs; then what can only be typed.
  const rank = (name: string) => (isPreset(name) ? 0 : controlOf(name) ? 1 : 2)
  const props = [...t.props].sort((a, b) => rank(a.name) - rank(b.name))
  const preset = t.props.find((p) => isPreset(p.name))
  const colours = t.controls.filter((c) => c.kind === 'color')

  // "The View Transitions API — Chrome 111+, Safari 18+. Older browsers…"
  const [, api, browsers, fallback] = t.requires?.match(/^The (.+?) — (.+?)\. (.+)$/) ?? []
  const [lead, ...rest] = t.description.split('\n\n')

  return (
    <div ref={root} className="mt-10">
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
        <CopyButton
          text={version}
          label="Copy your version"
          className={`flex h-8 items-center gap-2 rounded-[8px] bg-foreground/[0.08] px-3 text-[13px] whitespace-nowrap ${tuned ? '' : 'invisible'}`}
        >
          Copy yours
        </CopyButton>
      </nav>

      <Section id="add">
        <InstallCommand slug={t.slug} />
        <dl className="mt-7 space-y-3">
          <Fact label="Pulls in" items={t.dependencies.length ? t.dependencies : ['nothing else']} />
          {api && <Fact label="Needs" items={[api]} />}
          {browsers && <Fact label="Runs in" items={browsers.split(', ')} />}
        </dl>
        {fallback && <p className="mt-3 pl-24 text-[13.5px] leading-[1.55] text-foreground/55 text-pretty">{fallback}</p>}
      </Section>

      <Section id="use">
        <CodeBlock code={code} label="app/layout.tsx" lit={lit} own={own} />
        {css && (
          <div className="mt-4">
            <CodeBlock code={css} label="components/transitions.css" />
          </div>
        )}
        <div className="mt-6 border-y border-border">
          <Fold summary="Changing page from code, not a link">
            {t.dependencies.includes('next-transition-router') ? (
              <>
                <p>Next&rsquo;s own router.push() changes the page with no animation. Use this one and it plays.</p>
                <CodeBlock code={FROM_CODE} label="any client component" />
              </>
            ) : (
              <p>
                This one plays on links only. router.push() still changes the page, with no animation, so use a Link
                wherever you want it seen.
              </p>
            )}
          </Fold>
        </div>
      </Section>

      <Section
        id="tune"
        aside={
          <button type="button" onClick={onReset} className={`footer-link relative text-[14px] leading-none text-foreground/65 before:absolute before:-inset-2.5 before:content-[''] ${tuned ? '' : 'invisible'}`}>
            Reset all
          </button>
        }
      >
        <Looks t={t} values={values} onChange={onChange} />
        <ul className="-mb-5">
          {colours.map((c) => (
            <PropRow
              key={c.key}
              prop={{ name: c.label, type: c.cssVar, def: c.def, description: 'A CSS variable in transitions.css.' }}
              control={c}
              value={values[c.key]}
              onChange={set(c.key)}
            />
          ))}
          {props.map((p) => (
            <PropRow key={p.name} prop={p} control={controlOf(p.name)} value={values[p.name]} swatches={isPreset(p.name) ? t.swatches : undefined} onChange={set(p.name)} />
          ))}
        </ul>
      </Section>

      <Section id="how">
        {timeline}
        <p className="mt-10 max-w-[52ch] text-[16px] leading-[1.6] text-foreground/85 text-pretty">{lead}</p>
        {rest.length > 0 && (
          <div className="mt-6 border-y border-border">
            <Fold summary="The longer version">
              {rest.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </Fold>
          </div>
        )}
      </Section>

      <Section id="notes">
        <div className="-mt-3 divide-y divide-border">
          {t.notes.map((note) => {
            const { point, rest: why } = splitNote(note)
            return why ? (
              <Fold key={note} summary={point}>
                <p>{why}</p>
              </Fold>
            ) : (
              <p key={note} className="flex min-h-14 items-center py-3.5 text-[16px] leading-snug text-foreground/90 text-pretty">
                {point}
              </p>
            )
          })}
          <p className="flex min-h-14 items-center py-3.5 text-[16px] leading-snug text-foreground/90 text-pretty">
            Visitors who ask for reduced motion get the page straight away, with nothing to set up.
          </p>
          {preset && (
            <Fold summary="Every colour reads from a CSS variable">
              <p>
                So a preset is only a class. Pass one as {preset.name}, or set the variables yourself for anything the
                presets do not cover.
              </p>
            </Fold>
          )}
        </div>
        {t.inspiredBy && (
          <p className="mt-10 text-[14px] text-foreground/55">
            Inspired by the transition on{' '}
            <a href={t.inspiredBy.url} target="_blank" rel="noreferrer" className="footer-link text-foreground/85">
              {t.inspiredBy.name}
            </a>
            , rebuilt from scratch.
          </p>
        )}
      </Section>
    </div>
  )
}
