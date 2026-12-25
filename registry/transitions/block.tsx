'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

/**
 * Block.
 *
 * One flat block grows out of the bottom corner, stops just short, and closes.
 * It opens the same way at the opposite corner: a rim of the next page, then
 * all of it. Each side of the block keeps its own time, height ahead of width,
 * which is the whole of its character.
 *
 * The block is the colour of the words on the page it is over, so nothing new
 * is brought to the screen: black on a white page, white on a black one. If the
 * next page is the other way round, it turns over while it is closed.
 *
 * Inspired by the transition on kasperlaigaardstudio.com.
 *
 *   // app/layout.tsx
 *   <BlockTransition>{children}</BlockTransition>
 */
export type BlockOptions = {
  /** The bottom corner it grows from. It leaves by the top corner opposite. */
  from: 'right' | 'left'
  /** How much of the page is left showing when it stops short, as a share of the screen. 0 goes straight through. */
  rim: number
  /** Seconds the width runs behind the height. */
  lag: number
  /** Seconds it takes to cover the page. */
  duration: number
  /** Seconds it takes to uncover the next one. */
  reveal: number
  /** Divides the whole run. Above 1 is faster. */
  speed: number
  /** "words" is the colour of the text on whichever page it is over. "custom" applies nothing, leaving --block-fill to you. */
  palette: 'words' | 'ink' | 'paper' | 'custom'
}

const DEFAULTS: BlockOptions = {
  from: 'right',
  rim: 0.08,
  lag: 0.07,
  duration: 0.95,
  reveal: 0.95,
  speed: 1,
  palette: 'words',
}

/** What is not covered on each side, 0 to 1. */
type Sides = { top: number; right: number; bottom: number; left: number }

const draw = (block: HTMLElement, s: Sides, from: BlockOptions['from']) => {
  const [right, left] = from === 'right' ? [s.right, s.left] : [s.left, s.right]
  block.style.clipPath = `inset(${[s.top, right, s.bottom, left].map((n) => `${(n * 100).toFixed(3)}%`).join(' ')})`
}

/** Seconds it takes to turn over, on the way between a dark page and a light one. */
const TURN = 0.16

/** The colour of the words nearest the middle of the screen, which is not always the body's. */
const words = () => getComputedStyle(document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2) ?? document.body).color

export const BlockTransition = createTransition<BlockOptions>({
  defaults: DEFAULTS,

  overlay: (o) => <div className={`block-sheet block-${o.palette}`} />,

  leave: ({ overlay, options: o, done }) => {
    const block = overlay.querySelector<HTMLElement>('.block-sheet')
    if (!block) return done()
    if (o.palette === 'words') block.style.setProperty('--block-fill', words())
    else block.style.removeProperty('--block-fill')

    const s: Sides = { top: 1, right: 0, bottom: 0, left: 1 }
    const tl = gsap.timeline({ onUpdate: () => draw(block, s, o.from), onComplete: done })
    // Two thirds of it to get most of the way, the rest to think about it and close.
    const grow = o.rim ? o.duration * 0.72 : o.duration - o.lag
    tl.to(s, { top: o.rim, duration: grow, ease: 'expo.inOut' }, 0)
    tl.to(s, { left: o.rim, duration: grow, ease: 'expo.inOut' }, o.lag)
    if (o.rim) {
      const shut = o.duration * 0.36
      tl.to(s, { top: 0, duration: shut, ease: 'power2.in' }, o.duration - shut - o.lag)
      tl.to(s, { left: 0, duration: shut, ease: 'power2.in' }, o.duration - shut)
    }
    tl.timeScale(o.speed)
    return () => tl.kill()
  },

  enter: ({ overlay, options: o, done }) => {
    const block = overlay.querySelector<HTMLElement>('.block-sheet')
    if (!block) return done()

    const s: Sides = { top: 0, right: 0, bottom: 0, left: 0 }
    const was = block.style.getPropertyValue('--block-fill')
    const now = o.palette === 'words' ? words() : was
    if (now !== was) {
      block.style.setProperty('--block-fill', now)
      block.animate({ backgroundColor: [was, now] }, { duration: (TURN * 1000) / o.speed, easing: 'ease-in-out' })
    }
    const tl = gsap.timeline({
      delay: now === was ? 0 : TURN / o.speed,
      onUpdate: () => draw(block, s, o.from),
      onComplete: () => {
        block.style.clipPath = ''
        done()
      },
    })
    // The way in, backwards: the rim first, then the rest, and height ahead of width again.
    if (o.rim) {
      const crack = o.reveal * 0.36
      tl.to(s, { bottom: o.rim, duration: crack, ease: 'power2.out' }, 0)
      tl.to(s, { right: o.rim, duration: crack, ease: 'power2.out' }, o.lag)
    }
    const go = o.rim ? o.reveal * 0.72 : o.reveal - o.lag
    tl.to(s, { bottom: 1, duration: go, ease: 'expo.inOut' }, o.reveal - go - o.lag)
    tl.to(s, { right: 1, duration: go, ease: 'expo.inOut' }, o.reveal - go)
    tl.timeScale(o.speed)
    return () => tl.kill()
  },
})
