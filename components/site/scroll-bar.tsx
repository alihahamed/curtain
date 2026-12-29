'use client'

import { useEffect, useRef, type PointerEvent } from 'react'
import { getLenis } from '@/components/site/smooth-scroll'

/**
 * The page's scrollbar: a slim pill that floats over the page, comes in while
 * it moves, thickens under the pointer and can be dragged. The browser's own is
 * hidden only once this is here to replace it, and never on a touch screen, where
 * it looks like this already. Everything else that scrolls gets the same
 * pill from the stylesheet.
 */
export function ScrollBar() {
  const rail = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return
    const root = document.documentElement
    const el = rail.current!
    root.classList.add('own-scrollbar')
    let idle = 0
    const place = () => {
      const share = innerHeight / root.scrollHeight
      const h = Math.max(48, el.clientHeight * share)
      const at = scrollY / Math.max(1, root.scrollHeight - innerHeight)
      el.toggleAttribute('data-off', share >= 1)
      pill.current!.style.height = `${h}px`
      pill.current!.style.translate = `0 ${at * (el.clientHeight - h)}px`
    }
    const moved = () => {
      place()
      el.toggleAttribute('data-moving', true)
      clearTimeout(idle)
      idle = window.setTimeout(() => el.removeAttribute('data-moving'), 900)
    }
    place()
    const size = new ResizeObserver(place)
    size.observe(document.body)
    addEventListener('scroll', moved, { passive: true })
    addEventListener('resize', place)
    return () => {
      root.classList.remove('own-scrollbar')
      clearTimeout(idle)
      size.disconnect()
      removeEventListener('scroll', moved)
      removeEventListener('resize', place)
    }
  }, [])

  // On the pill it is picked up where it was pressed; on the rail the pill comes to the pointer first.
  const press = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.preventDefault()
    const el = rail.current!
    const box = pill.current!.getBoundingClientRect()
    const grip = e.target === pill.current ? e.clientY - box.top : box.height / 2
    const top = el.getBoundingClientRect().top
    const to = (y: number) => {
      const root = document.documentElement
      const t = Math.min(1, Math.max(0, (y - top - grip) / (el.clientHeight - box.height)))
      const target = t * (root.scrollHeight - innerHeight)
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true })
      else scrollTo(0, target)
    }
    to(e.clientY)
    el.setPointerCapture(e.pointerId)
    el.setAttribute('data-held', '')
    const drag = (m: globalThis.PointerEvent) => to(m.clientY)
    const drop = () => {
      el.removeAttribute('data-held')
      el.removeEventListener('pointermove', drag)
      el.removeEventListener('lostpointercapture', drop)
    }
    el.addEventListener('pointermove', drag)
    el.addEventListener('lostpointercapture', drop)
  }

  return (
    <div ref={rail} data-off="" aria-hidden="true" onPointerDown={press} className="scroll-rail">
      <div ref={pill} className="scroll-pill" />
    </div>
  )
}
