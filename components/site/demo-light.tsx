'use client'

import { useTransitionState } from 'next-transition-router'
import { useEffect, useRef } from 'react'
import { createRig, looks, type Light, type Rig } from '@/lib/demo-shader'

/**
 * Kept between pages. The two pages of a demo are the same light on black and
 * on paper, so turning the page must not mean building it again.
 */
let rig: Rig | null = null
let built: Light | null = null

/**
 * Sets the picture behind a demo page moving. The still is what arrives with
 * the page; this starts from the same instant and fades in over it, so nothing
 * is seen to start. It runs only while it is on screen, and holds its last
 * frame while a transition plays, so the transition has the machine to itself.
 */
export function DemoLight({ light, dark }: { light: Light; dark: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const { stage } = useTransitionState()
  const settled = stage === 'none'

  useEffect(() => {
    const box = host.current
    if (!box || !settled || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    let frame = 0
    let wait = 0
    let last = 0
    let seconds = looks[light].at

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 32) return
      seconds += last ? Math.min(now - last, 100) / 1000 : 0
      last = now
      rig?.draw(seconds, dark)
    }
    const stop = () => {
      window.clearTimeout(wait)
      cancelAnimationFrame(frame)
      frame = wait = last = 0
    }
    const start = () => {
      if (!rig || built !== light) {
        rig = createRig(light)
        built = light
      }
      if (!rig) return
      if (rig.canvas.parentElement !== box) {
        rig.canvas.style.opacity = '0'
        box.append(rig.canvas)
        seconds = looks[light].at
      }
      rig.draw(seconds, dark)
      const { canvas } = rig
      frame = requestAnimationFrame((now) => {
        canvas.style.opacity = '1'
        tick(now)
      })
    }
    const sync = () => {
      const away = document.hidden || root.hasAttribute('data-paused')
      const busy = [...root.classList].some((c) => c.startsWith('vt-'))
      if (away || busy) {
        stop()
        if (away && rig) {
          rig.canvas.remove()
          rig.release()
          rig = null
        }
      } else if (!frame && !wait) wait = window.setTimeout(start, 200)
    }

    sync()
    const watch = new MutationObserver(sync)
    watch.observe(root, { attributes: true, attributeFilter: ['class', 'data-paused'] })
    document.addEventListener('visibilitychange', sync)
    return () => {
      stop()
      watch.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [light, dark, settled])

  return <div ref={host} aria-hidden="true" className="demo-moving" />
}
