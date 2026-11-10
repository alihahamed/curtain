import type { ReactNode } from 'react'
import { installCommand, type TransitionMeta } from '@/lib/transitions'
import { ApiReference } from '@/components/site/api-reference'
import { CodeBlock } from '@/components/site/code-block'

/**
 * A numbered rule over each heading, so the eye can find a section without
 * reading it. `docs-in` is what the drawer staggers on when it opens.
 */
function Section({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="docs-in mt-11 first:mt-0" style={{ '--i': n } as React.CSSProperties}>
      <div className="flex items-center gap-3">
        <span className="text-[12px] tabular-nums text-foreground/35">
          {String(n).padStart(2, '0')}
        </span>
        <h2 className="font-heading text-[15px] tracking-[0.01em] text-foreground">{title}</h2>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Everything written about one transition: install, usage, props, how it works, colour, notes. */
export function TransitionDocs({ t }: { t: TransitionMeta }) {
  // Numbered as rendered, since colour is only there for some of them.
  let n = 0

  return (
    <div className="mt-12 pb-24">
      <Section n={++n} title="Installation">
        <CodeBlock code={installCommand(t.slug)} label="Terminal" />
        {t.dependencies.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-foreground/45">pulls in</span>
            {t.dependencies.map((d) => (
              <span
                key={d}
                className="rounded-full border border-border px-2.5 py-1 text-[12px] text-foreground/70"
              >
                {d}
              </span>
            ))}
          </div>
        )}
      </Section>

      <Section n={++n} title="Usage">
        <CodeBlock code={t.usage} label="app/layout.tsx" />
      </Section>

      <Section n={++n} title="Props">
        <ApiReference props={t.props} />
      </Section>

      <Section n={++n} title="How it works">
        <p className="text-[15px] leading-[1.65] text-foreground/75 text-pretty">{t.description}</p>
      </Section>

      {t.swatches && (
        <Section n={++n} title="Colour">
          <p className="text-[15px] leading-[1.65] text-foreground/75 text-pretty">
            Every colour reads from a CSS variable, so a preset is only a class. Pass one
            as <code className="rounded-[6px] bg-foreground/[0.06] px-1.5 py-0.5 text-[13px]">palette</code>,
            or set the variables yourself for anything the presets do not cover.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {t.swatches.map((s) => (
              <li
                key={s.name}
                className="flex items-center gap-2.5 rounded-full border border-border py-1.5 pr-3.5 pl-1.5"
              >
                <span className="flex overflow-hidden rounded-full border border-border/60">
                  <span className="size-4" style={{ background: s.from }} />
                  <span className="size-4" style={{ background: s.to }} />
                </span>
                <span className="text-[13px] text-foreground/70">{s.name}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section n={++n} title="Worth knowing">
        <ul className="space-y-3">
          {t.notes.map((note) => (
            <li key={note} className="flex gap-3 text-[15px] leading-[1.65] text-foreground/75">
              <span aria-hidden="true" className="mt-[0.6em] size-1 shrink-0 rounded-full bg-foreground/30" />
              <span className="text-pretty">{note}</span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}
