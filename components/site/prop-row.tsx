'use client'

import { useId, type ReactNode } from 'react'
import { Choices, Slider } from '@/components/site/field'
import type { Control, PropDoc, TransitionMeta } from '@/lib/transitions'

type Value = string | number

/** What the type allows that there is no control for, such as "custom". */
const unlisted = (type: string, options: string[]) =>
  (type.match(/"[^"]+"/g) ?? []).map((s) => s.slice(1, -1)).filter((s) => !options.includes(s))

/** A line may break between words, never inside the name of a CSS variable. */
const whole = (text: string) =>
  text.split(/(--[\w-]*\w)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )

/**
 * A prop: what it is called, where it is set, and a quiet line on what it does.
 * The line is never folded. The way back is there once there is somewhere to go
 * back to, and it says where that is, so the default is always in view.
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

  const about = (
    <p id={id} className="max-w-[56ch] text-[13.5px] leading-[1.55] text-foreground/55 text-pretty">
      {whole(prop.description)}
    </p>
  )
  // Always there, so its coming and going moves nothing.
  const back = control && (
    <button
      type="button"
      onClick={() => onChange(control.def)}
      className={`footer-link relative shrink-0 text-[13px] leading-[1.6] whitespace-nowrap text-foreground/60 tabular-nums before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-[''] ${value !== control.def ? '' : 'invisible'}`}
    >
      reset to {control.def}
    </button>
  )

  if (control?.kind === 'range') {
    return (
      <li className="py-2.5">
        <Slider control={control} name={<h3>{prop.name}</h3>} label={prop.name} value={Number(value)} onChange={onChange} describedBy={id} />
        <div className="mt-2 flex items-start justify-between gap-5 px-1">
          {about}
          {back}
        </div>
      </li>
    )
  }

  let aside: ReactNode = back
  if (control?.kind === 'color') {
    aside = (
      <div className="flex items-center gap-4">
        {back}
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
      </div>
    )
  } else if (!control && prop.def !== '—') {
    aside = <span className="text-[13px] text-foreground/50">default {prop.def}</span>
  }

  return (
    <li className="py-4">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h3 className="flex items-baseline gap-2.5 text-[17px] text-foreground">
          {prop.name}
          {/* A choice shows its own type, in the choices. Anything else says it by the name. */}
          {control?.kind !== 'select' && <span className="font-sans text-[13px] font-medium text-foreground/45">{prop.type}</span>}
        </h3>
        {aside}
      </div>
      <div className="mt-0.5">{about}</div>
      {control?.kind === 'select' && (
        <Choices
          label={prop.name}
          options={control.options}
          typed={unlisted(prop.type, control.options)}
          value={String(value)}
          onChange={onChange}
          swatches={swatches}
          describedBy={id}
          className="mt-4"
        />
      )}
    </li>
  )
}
