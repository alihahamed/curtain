'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Control, PropDoc, TransitionMeta } from '@/lib/transitions'

type Value = string | number

/** What the type allows that there is no control for, such as "custom". */
const unlisted = (type: string, options: string[]) =>
  (type.match(/"[^"]+"/g) ?? []).map((s) => s.slice(1, -1)).filter((s) => !options.includes(s))

/** The choices, as colours when the transition ships them and as chips when it does not. */
function Options({
  control,
  type,
  value,
  swatches,
  describedBy,
  onChange,
}: {
  control: Extract<Control, { kind: 'select' }>
  type: string
  value: Value
  swatches: TransitionMeta['swatches']
  describedBy: string
  onChange: (v: Value) => void
}) {
  const group = useId()
  const tiles = swatches?.some((s) => control.options.includes(s.name))
  return (
    <div
      role="radiogroup"
      aria-label={control.key}
      aria-describedby={describedBy}
      className={tiles ? 'mt-5 grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-x-3 gap-y-5' : 'mt-4 flex flex-wrap gap-2'}
    >
      {control.options.map((o) => {
        const swatch = swatches?.find((s) => s.name === o)
        const input = (
          <input type="radio" name={group} value={o} checked={String(value) === o} onChange={() => onChange(o)} className="peer sr-only" />
        )
        const isDefault = o === control.def && <span className="text-[12px] text-foreground/50">default</span>
        return tiles ? (
          <label key={o} className="group cursor-pointer text-[13px] text-foreground/65 has-checked:text-foreground">
            {input}
            <span
              aria-hidden="true"
              className="prop-tile block h-16 rounded-[12px] border border-foreground/15 peer-checked:border-transparent peer-checked:outline-2 peer-checked:outline-offset-3 peer-checked:outline-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-brand"
              style={{ background: swatch ? `linear-gradient(115deg, ${swatch.from} 50%, ${swatch.to} 50%)` : 'color-mix(in oklab, var(--foreground) 7%, transparent)' }}
            />
            <span className="mt-2.5 flex flex-col leading-snug">
              {o}
              {isDefault}
            </span>
          </label>
        ) : (
          <label
            key={o}
            className="nav-control flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-foreground/[0.06] px-3.5 text-[14px] text-foreground/70 has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand has-checked:[&>span]:text-background/60"
          >
            {input}
            {o}
            {isDefault}
          </label>
        )
      })}
      {!tiles &&
        unlisted(type, control.options).map((o) => (
          <span key={o} className="flex h-10 items-center rounded-[10px] border border-dashed border-foreground/20 px-3.5 text-[14px] text-foreground/50">
            {o}
          </span>
        ))}
      {tiles &&
        unlisted(type, control.options).map((o) => (
          <span key={o} className="text-[13px] text-foreground/50">
            <span aria-hidden="true" className="block h-16 rounded-[12px] border border-dashed border-foreground/20" />
            <span className="mt-2.5 block">{o}</span>
          </span>
        ))}
    </div>
  )
}

/**
 * A prop in two layers: its name and value, which are read, and a quiet line
 * on what it does, which is there when wanted. For a number the rule that
 * closes the row is the slider itself.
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

  let input: ReactNode = null
  if (control?.kind === 'range') {
    const along = (v: number) => (v - control.min) / (control.max - control.min)
    input = (
      <div className="prop-track mt-2 mb-5" style={{ '--p': along(Number(value)), '--d': along(control.def) } as CSSProperties}>
        <span className="prop-home text-[12px] whitespace-nowrap text-foreground/50 tabular-nums">default {control.def}</span>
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
    input = <Options control={control} type={prop.type} value={value!} swatches={swatches} describedBy={id} onChange={onChange} />
  }

  // A choice shows its own type, in the choices. Anything else says it by the name.
  const type = control?.kind === 'select' ? null : prop.type

  return (
    <li className="py-5">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h3 className="flex items-baseline gap-2.5 text-[17px] text-foreground">
          {prop.name}
          {type && <span className="font-sans text-[13px] font-medium text-foreground/45">{type}</span>}
        </h3>
        <div className="flex items-center gap-4">
          {/* Always there, so its coming and going moves nothing. */}
          {control && (
            <button
              type="button"
              onClick={() => onChange(control.def)}
              className={`footer-link relative text-[13px] text-foreground/55 before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-[''] ${changed ? '' : 'invisible'}`}
            >
              put it back
            </button>
          )}
          {control?.kind === 'range' && <output className="min-w-[3.2ch] text-right font-heading text-[22px] leading-none tabular-nums text-foreground">{value}</output>}
          {control?.kind === 'color' && (
            <label className="relative flex cursor-pointer items-center gap-3 text-[15px] before:absolute before:-inset-2 before:content-['']">
              {value}
              <input
                type="color"
                value={String(value)}
                onChange={(e) => onChange(e.target.value)}
                aria-label={prop.name}
                aria-describedby={id}
                className="colour-well relative h-9 w-14 cursor-pointer rounded-[10px] border border-foreground/20 bg-transparent"
              />
            </label>
          )}
          {!control && prop.def !== '—' && <span className="text-[13px] text-foreground/50">default {prop.def}</span>}
        </div>
      </div>
      <p id={id} className="mt-0.5 max-w-[56ch] text-[13.5px] leading-[1.55] text-foreground/55 text-pretty">
        {prop.description}
      </p>
      {input}
    </li>
  )
}
