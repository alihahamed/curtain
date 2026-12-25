'use client'

import { useTransitionState } from 'next-transition-router'
import { useEffect } from 'react'

export type ProbeState = 'idle' | 'leaving' | 'entering'

/** Any view transition in flight has its scoping class on the root (view-transition-core). */
const viewTransition = () =>
  [...document.documentElement.classList].some((c) => c.startsWith('vt-'))

/**
 * Tells the page holding this frame where the transition has got to, so the
 * docs timeline runs off the real thing rather than a guess. Rendered inside
 * the demo page, so the one that unmounts and the one that arrives both report;
 * the listener ignores repeats.
 */
export function PreviewProbe() {
  const { stage } = useTransitionState()

  useEffect(() => {
    if (window.parent === window) return
    const report = () => {
      const state: ProbeState = viewTransition() ? 'entering' : stage === 'none' ? 'idle' : stage
      window.parent.postMessage({ curtain: state }, location.origin)
    }
    report()
    const watch = new MutationObserver(report)
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    // The holding page may start listening after this first reports, so it asks.
    const onAsk = (e: MessageEvent) => {
      if (e.source === window.parent && e.data?.curtainAsk) report()
    }
    window.addEventListener('message', onAsk)
    return () => {
      watch.disconnect()
      window.removeEventListener('message', onAsk)
    }
  }, [stage])

  return null
}
