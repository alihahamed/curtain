'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Control, PropDoc, TransitionMeta } from '@/lib/transitions'

type Value = string | number

/** One option, with its colours beside it when the transition ships them. */
function Options({
  control,
  value,
  swatches,
  describedBy,
  onChange,
}: {
  control: Extract<Control, { kind: 'select' }>
  value: Value
  swatches: TransitionMeta['swatches']
  describedBy: string
  onChange: (v: Value) => void
}) {
  const group = useId()
  return (
    <div role="radiogroup" aria-label={control.key} aria-describedby={describedBy} className="mt-3 mb-5 flex flex-wrap gap-2">
      {control.options.map((o) => {
        const swatch = swatches?.find((s) => s.name === o)
        return (
          <label
            key={o}
            className="nav-control flex h-10 cursor-pointer items-center gap-2.5 rounded-[10px] border border-border px-3.5 text-[14px] text-foreground/75 has-checked:border-foreground/60 has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
          >
            <input type="radio" name={group} value={o} checked={String(value) === o} onChange={() => onChange(o)} className="sr-only" />
            {swatch && (
              <span aria-hidden="true" className="flex overflow-hidden rounded-full border border-foreground/20">
                <span className="h-4 w-2" style={{ background: swatch.from }} />
                <span className="h-4 w-2" style={{ background: swatch.to }} />
              </span>
            )}
            {o}
          </label>
        )
      })}
    </div>
  )
}

/**
 * A prop, what it does, and the thing that changes it. For a number the rule
 * that closes the row is the slider itself; a prop with nothing to turn closes
 * with a plain one.
 */
export function PropRow({
  prop,
  control,
  value,
  swatches,
  onChange,
}: {
  prop: PropDoc
  control?: Control
  value?: Value
  swatches?: TransitionMeta['swatches']
  onChange: (v: Value) => void
}) {
  const id = useId()
  const changed = control !== undefined && value !== control.def
  const presets = control?.kind === 'select' && swatches?.some((s) => control.options.includes(s.name))

  let input: ReactNode = null
  if (control?.kind === 'range') {
    const along = (v: number) => (v - control.min) / (control.max - control.min)
    input = (
      <div className="prop-track" style={{ '--p': along(Number(value)), '--d': along(control.def) } as CSSProperties}>
        <input
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          onChange={(e) => onChange(+e.target.value)}
          aria-label={prop.name}
          aria-describedby={id}
          className="prop-range"
        />
      </div>
    )
  } else if (control?.kind === 'select') {
    input = <Options control={control} value={value!} swatches={swatches} describedBy={id} onChange={onChange} />
  }

  return (
    <li className={`pt-4 ${control?.kind === 'range' ? '' : 'border-b border-foreground/16'} ${input ? '' : 'pb-5'}`}>
      <div className="flex min-h-7 items-center justify-between gap-4">
        <h3 className="text-[16px] text-foreground">{prop.name}</h3>
        <div className="flex items-center gap-3 text-[15px]">
          {changed && (
            <button
              type="button"
              onClick={() => onChange(control.def)}
              className="footer-link relative text-[13px] text-foreground/60 before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-['']"
            >
              put it back
            </button>
          )}
          {control?.kind === 'range' && <output className="tabular-nums text-foreground">{value}</output>}
          {control?.kind === 'color' && (
            <label className="relative flex cursor-pointer items-center gap-2.5 before:absolute before:-inset-2 before:content-['']">
              <span className="tabular-nums">{value}</span>
              <input
                type="color"
                value={String(value)}
                onChange={(e) => onChange(e.target.value)}
                aria-label={prop.name}
                aria-describedby={id}
                className="colour-well relative size-7 cursor-pointer rounded-[8px] border border-foreground/20 bg-transparent"
              />
            </label>
          )}
        </div>
      </div>
      <p id={id} className="mt-1 max-w-[60ch] text-[15px] leading-[1.6] text-foreground/75 text-pretty">
        {prop.description}
      </p>
      <p className="mt-1.5 text-[13px] leading-[1.6] text-foreground/55">
        {prop.type}
        {prop.def !== '—' && `, default ${prop.def}`}
      </p>
      {presets && (
        <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-foreground/75 text-pretty">
          Every colour reads from a CSS variable, so a preset is only a class. Pass one
          as {prop.name}, or set the variables yourself for anything the presets do not cover.
        </p>
      )}
      {input}
    </li>
  )
}
