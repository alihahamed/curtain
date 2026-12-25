'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

const NUMERIC = /^-?\d+(\.\d+)?$/

const parse = (params: URLSearchParams): Record<string, string | number> =>
  Object.fromEntries(
    [...params.entries()]
      .filter(([k]) => k !== 'loop') // the tiles' auto-advance flag, not an option
      .map(([k, v]) => [k, NUMERIC.test(v) ? Number(v) : v]),
  )

/**
 * Options for a preview frame. They start from the query string, and the page
 * holding the frame can send new ones while it runs, which is how the stage
 * turns a knob without reloading what you are looking at.
 *
 * Held in state rather than read straight off the URL: the links between the
 * two preview routes carry no query, so reading directly would reset every
 * option the moment the page transitions. The preview layout spans both routes
 * and does not remount, so the last values asked for are the ones that stick.
 */
export function usePreviewOptions(): Record<string, string | number> {
  const params = useSearchParams()
  const [options, setOptions] = useState(() => parse(new URLSearchParams(params)))

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return
      if (typeof e.data?.curtainOptions === 'string') setOptions(parse(new URLSearchParams(e.data.curtainOptions)))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return options
}

/** Colour overrides arrive as plain keys; map them onto the CSS variables. */
export const cssVars = (options: Record<string, string | number>, map: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(map)
      .filter(([key]) => options[key] != null)
      .map(([key, variable]) => [variable, String(options[key])]),
  ) as React.CSSProperties
