'use client'

import { useMemo, useState } from 'react'
import { Choices, Slider } from '@/components/site/field'
import type { Control, TransitionMeta } from '@/lib/transitions'

export type Values = Record<string, string | number>

export const defaultsOf = (controls: Control[]): Values =>
  Object.fromEntries(controls.map((c) => [c.key, c.def]))

/** Only what differs from the defaults, so the preview URL stays readable. */
export const changedOnly = (controls: Control[], values: Values) =>
  Object.fromEntries(
    controls.filter((c) => values[c.key] !== c.def).map((c) => [c.key, String(values[c.key])]),
  )

function Row({
  control,
  value,
  swatches,
  onChange,
}: {
  control: Control
  value: string | number
  swatches?: TransitionMeta['swatches']
  onChange: (v: string | number) => void
}) {
  if (control.kind === 'range')
    return <Slider small control={control} name={<span>{control.label}</span>} label={control.label} value={Number(value)} onChange={onChange} />

  if (control.kind === 'select')
    return (
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 py-1">
        <span className="text-[13.5px]">{control.label}</span>
        <Choices small label={control.label} options={control.options} value={String(value)} swatches={swatches} onChange={onChange} />
      </div>
    )

  return (
    <label className="flex h-10 cursor-pointer items-center gap-3 px-3.5 text-[13.5px]">
      <span className="flex-1">{control.label}</span>
      <span className="text-foreground/60">{String(value)}</span>
      <input
        type="color"
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="colour-well h-7 w-11 cursor-pointer rounded-[8px] border border-foreground/20 bg-transparent"
      />
    </label>
  )
}

/**
 * Renders whatever a transition declares. Nothing here knows what a zip or a
 * crayon is — the same panel serves the docs page and the lab harness.
 */
export function Customize({
  controls,
  values,
  swatches,
  onChange,
  onReset,
  title = 'Customize',
  /** One per row, for narrow places like the stage's popover. */
  stacked = false,
  /** No frame and no header of its own; the caller draws those. */
  bare = false,
}: {
  controls: Control[]
  values: Values
  swatches?: TransitionMeta['swatches']
  onChange: (next: Values) => void
  onReset: () => void
  title?: string
  stacked?: boolean
  bare?: boolean
}) {
  return (
    <div className={stacked ? '' : 'rounded-xl border border-border p-4'}>
      <div className={`mb-4 flex items-center justify-between ${bare ? 'hidden' : ''}`}>
        <h3 className="text-sm font-medium">{title}</h3>
        <button
          onClick={onReset}
          className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          reset
        </button>
      </div>
      <div className={bare ? 'grid gap-2 px-2.5 pb-2.5' : stacked ? 'grid gap-2.5' : 'grid gap-2.5 md:grid-cols-2 xl:grid-cols-3'}>
        {controls.map((c) => (
          <Row
            key={c.key}
            control={c}
            value={values[c.key] ?? c.def}
            swatches={swatches}
            onChange={(v) => onChange({ ...values, [c.key]: v })}
          />
        ))}
      </div>
    </div>
  )
}

/** Convenience for pages that just want local state. */
export function useCustomize(controls: Control[]) {
  const initial = useMemo(() => defaultsOf(controls), [controls])
  const [values, setValues] = useState<Values>(initial)
  const query = useMemo(
    () => new URLSearchParams(changedOnly(controls, values)).toString(),
    [controls, values],
  )
  return { values, setValues, reset: () => setValues(initial), query }
}
