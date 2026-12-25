'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import type { ProbeState } from './preview-probe'

export type Playback = {
  /** The frame has loaded and is listening. */
  ready: boolean
  state: ProbeState
  /** The last full run, in ms either side of the swap. */
  measured: { before: number; after: number } | null
}

const REST: Playback = { ready: false, state: 'idle', measured: null }

/** Follows the transition playing in a frame. `onReady` fires when a fresh frame can take a click. */
export function usePlayback(frame: RefObject<HTMLIFrameElement | null>, onReady: () => void) {
  const [playback, setPlayback] = useState(REST)
  const run = useRef({ state: 'idle' as ProbeState, start: 0, swap: 0 })
  const ready = useRef(onReady)
  useEffect(() => {
    ready.current = onReady
  })

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return
      const state = e.data?.curtain as ProbeState | undefined
      if (!state) return
      const r = run.current
      if (state === 'idle' && r.state === 'idle') {
        setPlayback((p) => (p.ready ? p : { ...p, ready: true }))
        ready.current()
      }
      if (state === r.state) return
      // The page being left can still say "leaving" as the next one arrives.
      if (state === 'leaving' && r.state === 'entering') return

      const now = performance.now()
      if (state === 'leaving') r.start = now
      if (state === 'entering') {
        if (r.state === 'idle') r.start = now
        r.swap = now
      }
      const finished = state === 'idle' && r.state === 'entering'
      const measured = { before: r.swap - r.start, after: now - r.swap }
      r.state = state
      setPlayback((p) => ({
        ready: true,
        state,
        // Under reduced motion the page just changes, which is not a run worth timing.
        measured: finished && measured.after > 60 ? measured : p.measured,
      }))
    }
    window.addEventListener('message', onMessage)
    frame.current?.contentWindow?.postMessage({ curtainAsk: true }, location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [frame])

  return playback
}
