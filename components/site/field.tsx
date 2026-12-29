'use client'

import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Control, TransitionMeta } from '@/lib/transitions'

/**
 * A number. The whole box is the slider: what it is called at one end, where it
 * is at the other, and a notch in the bottom edge at the default. The docs and
 * the stage's knobs share it, small in the second.
 */
export function Slider({
  control,
  name,
  label,
  value,
  onChange,
  describedBy,
  small = false,
}: {
  control: Extract<Control, { kind: 'range' }>
  /** What is written in the box. */
  name: ReactNode
  label: string
  value: number
  onChange: (v: number) => void
  describedBy?: string
  small?: boolean
}) {
  const along = (v: number) => (v - control.min) / (control.max - control.min)
  const at = along(value)
  // Near either end the handle is among the words. The fill still says where it is.
  const crowded = (at > 0.015 && at < 0.16) || (at > 0.86 && at < 0.985)
  return (
    <div
      className={`field ${small ? 'field-small' : ''}`}
      data-changed={value !== control.def || undefined}
      data-crowded={crowded || undefined}
      style={{ '--p': at, '--d': along(control.def) } as CSSProperties}
    >
      <input
        type="range"
        min={control.min}
        max={control.max}
        step={control.step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        aria-label={label}
        aria-describedby={describedBy}
      />
      <div className={`pointer-events-none absolute inset-0 flex items-center justify-between ${small ? 'px-3.5 text-[13.5px]' : 'px-4.5 text-[16px]'}`}>
        {name}
        <output className={`font-heading leading-none font-semibold tabular-nums ${small ? 'text-[15px]' : 'text-[19px]'}`}>{value}</output>
      </div>
    </div>
  )
}

/** A choice, every option on show. One that is a colour carries it. */
export function Choices({
  label,
  options,
  value,
  onChange,
  swatches,
  typed = [],
  describedBy,
  small = false,
  className = '',
}: {
  label: string
  options: string[]
  value: string
  onChange: (v: string) => void
  swatches?: TransitionMeta['swatches']
  /** What the prop also takes and there is nothing to press for, such as "custom". */
  typed?: string[]
  describedBy?: string
  small?: boolean
  className?: string
}) {
  const group = useId()
  const size = small ? 'h-8 gap-2 text-[13px]' : 'h-11 gap-2.5 text-[15px]'
  return (
    <div role="radiogroup" aria-label={label} aria-describedby={describedBy} className={`flex flex-wrap ${small ? 'gap-1.5' : 'gap-2'} ${className}`}>
      {options.map((o) => {
        const swatch = swatches?.find((s) => s.name === o)
        const inset = swatch ? (small ? 'pr-3 pl-1.5' : 'pr-4 pl-2.5') : small ? 'px-3' : 'px-4'
        return (
          <label
            key={o}
            className={`look flex cursor-pointer items-center rounded-full bg-foreground/[0.07] text-foreground/75 hover:bg-foreground/[0.13] hover:text-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${size} ${inset}`}
          >
            <input type="radio" name={group} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />
            {swatch && (
              <span
                aria-hidden="true"
                className={`shrink-0 rounded-full border border-[rgb(128_128_128/0.35)] ${small ? 'size-5' : 'size-[26px]'}`}
                style={{ background: `linear-gradient(115deg, ${swatch.from} 50%, ${swatch.to} 50%)` }}
              />
            )}
            {o}
          </label>
        )
      })}
      {typed.map((o) => (
        <span key={o} className={`flex items-center rounded-full border border-dashed border-foreground/20 text-foreground/50 ${size} ${small ? 'px-3' : 'px-4'}`}>
          {o}
        </span>
      ))}
    </div>
  )
}
