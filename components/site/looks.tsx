'use client'

import { defaultsOf, type Values } from '@/components/site/customize'
import type { TransitionMeta } from '@/lib/transitions'

type Props = { t: TransitionMeta; values: Values; onChange: (next: Values) => void }

/** Every look, the untouched one first, as full sets of values. */
export const looksOf = (t: TransitionMeta) =>
  [{ name: 'As it comes', values: {} }, ...t.looks].map((look) => ({
    name: look.name,
    values: { ...defaultsOf(t.controls), ...look.values } as Values,
  }))

/** Whole settings to start from. The one in force is filled, until something is changed. */
export function Looks({ t, values, onChange, className = '', pill }: Props & { className?: string; pill: string }) {
  return (
    <div role="group" aria-label="Looks" className={`flex ${className}`}>
      {looksOf(t).map((look) => {
        const on = t.controls.every((c) => values[c.key] === look.values[c.key])
        return (
          <button
            key={look.name}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(look.values)}
            className={`look shrink-0 whitespace-nowrap ${pill} ${on ? 'bg-foreground text-background' : 'bg-foreground/[0.07] text-foreground/80 hover:bg-foreground/[0.13] hover:text-foreground'}`}
          >
            {look.name}
          </button>
        )
      })}
    </div>
  )
}

/** The transition's colours, one dot each, for the island. Changes the colour and leaves the look alone. */
export function Colours({ t, values, onChange }: Props) {
  const control = t.controls.find((c) => c.kind === 'select' && t.swatches?.some((s) => c.options.includes(s.name)))
  if (control?.kind !== 'select') return null
  return (
    <div role="radiogroup" aria-label="Colours" className="flex shrink-0">
      {t.swatches!
        .filter((s) => control.options.includes(s.name))
        .map((s) => (
          <label key={s.name} title={s.name} className="group grid size-9 cursor-pointer place-items-center">
            <input
              type="radio"
              name="island-colour"
              aria-label={s.name}
              checked={values[control.key] === s.name}
              onChange={() => onChange({ ...values, [control.key]: s.name })}
              className="peer sr-only"
            />
            <span
              className="look size-5 rounded-full border border-foreground/25 outline-offset-2 group-hover:scale-110 peer-checked:outline-2 peer-checked:outline-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-brand"
              style={{ background: `linear-gradient(115deg, ${s.from} 50%, ${s.to} 50%)` }}
            />
          </label>
        ))}
    </div>
  )
}
