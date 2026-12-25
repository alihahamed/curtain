'use client'

import { useLayoutEffect, useRef } from 'react'
import { pageScrolling } from '@/components/site/auto-advance'
import { createRig, looks, type Light, type Rig } from '@/lib/demo-shader'

/**
 * Kept between pages. The two pages of a demo are the same light on black and
 * on paper, so turning the page must not mean building it again, and the light
 * carries on from where the last page had it.
 */
let rig: Rig | null = null
let built: Light | null = null
let seconds = 0

/**
 * Sets the picture behind a demo page moving. The still is what arrives with
 * the page; this starts from the same instant and fades in over it, so nothing
 * is seen to start. It runs only while it is on screen, and straight through a
 * transition: the next page takes the light over in the frame it appears. Where
 * the browser photographs the page that is leaving (View Transitions), that one
 * page is still, and nothing here can change it.
 */
export function DemoLight({ light, dark }: { light: Light; dark: boolean }) {
  const host = useRef<HTMLDivElement>(null)

  // Layout, not effect: the next page must never be painted without its light.
  useLayoutEffect(() => {
    const box = host.current
    if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    let frame = 0
    let wait = 0
    let last = 0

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
        // Building it takes a few frames' worth of work. The still covers until the scroll is over.
        if (pageScrolling()) {
          wait = window.setTimeout(start, 200)
          return
        }
        rig = createRig(light)
        built = light
        seconds = looks[light].at
        if (rig) rig.canvas.style.opacity = '0'
      }
      if (!rig) return
      if (rig.canvas.parentElement !== box) box.append(rig.canvas)
      rig.draw(seconds, dark)
      const { canvas } = rig
      frame = requestAnimationFrame((now) => {
        canvas.style.opacity = '1'
        tick(now)
      })
    }
    const sync = () => {
      if (document.hidden || root.hasAttribute('data-paused')) {
        stop()
        if (rig) {
          rig.canvas.remove()
          rig.release()
          rig = null
        }
      } else if (frame || wait) return
      else if (rig && built === light) start()
      else wait = window.setTimeout(start, 200)
    }

    sync()
    const watch = new MutationObserver(sync)
    watch.observe(root, { attributes: true, attributeFilter: ['data-paused'] })
    document.addEventListener('visibilitychange', sync)
    return () => {
      stop()
      watch.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [light, dark])

  return <div ref={host} aria-hidden="true" className="demo-moving" />
}
