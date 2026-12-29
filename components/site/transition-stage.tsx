'use client'

import { ChevronLeft, ChevronRight, PanelLeftOpen, Play, Settings2, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Customize, useCustomize } from '@/components/site/customize'
import { CopyMenu } from '@/components/site/copy-menu'
import { LogoMark } from '@/components/site/logo-mark'
import { IconButton } from '@/components/site/icon-button'
import { Colours, Looks, looksOf } from '@/components/site/looks'
import { Timeline } from '@/components/site/timeline'
import { Tip } from '@/components/site/tip'
import { TransitionDocs } from '@/components/site/transition-docs'
import type { Ground } from '@/components/site/preview-probe'
import { usePlayback } from '@/components/site/use-playback'
import type { TransitionMeta } from '@/lib/transitions'

type Neighbour = { slug: string; name: string }

/**
 * Over the stage until its page has loaded and is listening, on the colour that
 * page will have. It only shows itself if that takes a moment, and after a good
 * while it offers to try again.
 */
function Waiting({ ground, onRetry }: { ground: Ground; onRetry: () => void }) {
  const [long, setLong] = useState(false)
  useEffect(() => {
    if (long) return
    const t = window.setTimeout(() => setLong(true), 12000)
    return () => window.clearTimeout(t)
  }, [long])
  return (
    <div role="status" className={`stage-wait absolute inset-0 grid place-items-center ${ground === 'dark' ? 'bg-[#0a0a0a] text-[#fafafa]' : 'bg-[#f4f1ea] text-[#1c1b1a]'}`}>
      <div className="flex flex-col items-center gap-5 text-[15px]">
        <LogoMark className={`size-10 ${long ? 'opacity-50' : 'stage-wait-mark'}`} />
        {long ? (
          <>
            <p>This one didn&rsquo;t load.</p>
            <button
              type="button"
              onClick={() => {
                setLong(false)
                onRetry()
              }}
              className="h-11 rounded-[10px] border border-current/20 px-4"
            >
              Try again
            </button>
          </>
        ) : (
          <p className="opacity-60">Setting the stage</p>
        )}
      </div>
    </div>
  )
}

/**
 * One transition, playing across the whole screen, with its controls in an
 * island at the bottom: replay, the props panel, the install command, the two
 * neighbours and the docs. Opening the docs splits the screen and the
 * transition keeps playing beside them. The docs and the props panel turn the
 * same values: change one and the running page takes it and plays once. Arrow
 * keys move between transitions, the number keys pick a look, R replays, D
 * opens the docs.
 */
export function TransitionStage({
  t,
  prev,
  next,
  opensOn,
}: {
  t: TransitionMeta
  prev: Neighbour
  next: Neighbour
  /** What the demo's first page is printed on. */
  opensOn: Ground
}) {
  const { slug, name, tagline, controls } = t
  const router = useRouter()
  const frame = useRef<HTMLIFrameElement>(null)
  const { values, setValues, reset, query } = useCustomize(controls)
  const [showDocs, setShowDocs] = useState(false)
  const [showProps, setShowProps] = useState(false)
  // What the frame was last told. It trails the controls: a drag is one play, not fifty.
  const [applied, setApplied] = useState('')
  // A new number is a new frame. Only needed for the few options read once at mount.
  const [load, setLoad] = useState({ n: 0, query: '' })
  const [covered, setCovered] = useState(false)
  const src = load.query ? `/preview/${slug}?${load.query}` : `/preview/${slug}`

  /** Click the shell's own link, the only honest way to start a real navigation. */
  const replay = useCallback(() => {
    const doc = frame.current?.contentDocument
    const link = doc?.querySelector<HTMLAnchorElement>('a[href^="/preview/"]')
    if (link) link.click()
    else setLoad((l) => ({ n: l.n + 1, query: applied }))
  }, [applied])

  const playNext = useRef(false)
  const playback = usePlayback(frame, () => {
    if (!playNext.current) return
    playNext.current = false
    setCovered(false)
    // A beat for the page to be seen, and for tear to build its scene while idle.
    window.setTimeout(replay, 450)
  }, opensOn)

  const mountOnly = controls.flatMap((c) => (c.kind === 'select' && c.fresh ? [values[c.key]] : [])).join()
  const mounted = useRef(mountOnly)

  // Hand a change to the running page and play it. Never mid-run: whatever is
  // playing finishes first, then the latest values go in, so nothing is cut off.
  useEffect(() => {
    if (query === applied || !playback.ready || playback.state !== 'idle') return
    let timer = 0
    const settle = () => {
      if (document.querySelector('input[type=range]:active')) {
        timer = window.setTimeout(settle, 80)
        return
      }
      setApplied(query)
      if (mounted.current !== mountOnly) {
        mounted.current = mountOnly
        setCovered(true)
        window.setTimeout(() => {
          playNext.current = true
          setLoad((l) => ({ n: l.n + 1, query }))
        }, 200)
        return
      }
      frame.current?.contentWindow?.postMessage({ curtainOptions: query }, location.origin)
      // Long enough for the frame to have rendered with them.
      window.setTimeout(replay, 100)
    }
    timer = window.setTimeout(settle, 220)
    return () => window.clearTimeout(timer)
  }, [query, applied, playback.ready, playback.state, mountOnly, replay])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement | null)?.closest('input, textarea, [contenteditable]')) return
      if (e.key === 'r') replay()
      if (e.key === 'd') setShowDocs((v) => !v)
      if (e.key === 'Escape') setShowDocs(false)
      const look = looksOf(t)[Number(e.key) - 1]
      if (look) setValues(look.values)
      if (e.key === 'ArrowLeft') router.push(`/transitions/${prev.slug}`)
      if (e.key === 'ArrowRight') router.push(`/transitions/${next.slug}`)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev.slug, next.slug, replay, router, setValues, t])

  // The knobs hang off the island, so with them open it stays put. Beside the docs it
  // still leaves, since the stage is smaller there and it covers more of it.
  const watching = playback.state !== 'idle' && !showProps

  // The panels are the other of the page. Some transitions swap the page as they
  // start, while the panels are still on their way out, so the change waits until
  // the run is over and they are gone.
  const [ground, setGround] = useState(opensOn)
  if (!watching && ground !== playback.ground) setGround(playback.ground)

  // The button that opens the docs is on the island and the one that closes them is in
  // the docs, so each hands the keyboard to the other.
  const opener = useRef<HTMLButtonElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current === showDocs) return
    wasOpen.current = showDocs
    const to = showDocs ? closer.current : opener.current
    to?.focus({ preventScroll: true })
  }, [showDocs])

  return (
    <div className={`fixed inset-0 flex overflow-hidden bg-background ${watching ? 'stage-playing' : ''}`}>
      <aside
        data-lenis-prevent
        inert={!showDocs}
        className={`stage-docs overflow-y-auto border-border bg-background ${showDocs ? 'stage-docs-open' : ''}`}
      >
        {/* Takes no room of its own, and stays in the corner however far down the words are. */}
        <div className="sticky top-0 z-20 h-0">
          <div className="absolute top-2 right-4 sm:right-7">
            <IconButton ref={closer} label="Close the docs" onClick={() => setShowDocs(false)}>
              <X />
            </IconButton>
          </div>
        </div>
        <div className="w-full overflow-x-clip px-6 pt-12 pb-28 sm:px-9">
          <header className="docs-in" style={{ '--i': 0 } as React.CSSProperties}>
            <Link href="/transitions" className="footer-link text-[13px] text-foreground/60">
              All transitions
            </Link>
            <h1 className="mt-5 font-heading text-[clamp(2.75rem,2rem+2.4vw,4rem)] leading-[0.95] font-semibold tracking-[-0.03em]">{name}</h1>
            <p className="mt-4 max-w-[34ch] text-[17px] leading-[1.45] text-foreground/60 text-balance">{tagline}</p>
          </header>
          <TransitionDocs
            t={t}
            values={values}
            onChange={setValues}
            onReset={reset}
            timeline={
              <Timeline beats={t.beats} duration={t.duration} tuned={applied !== ''} playback={playback} onPlay={replay} />
            }
          />
        </div>
      </aside>

      <div className="relative min-w-0 flex-1">
        <iframe
          key={load.n}
          ref={frame}
          src={src}
          title={`${name} playing`}
          className={`absolute inset-0 size-full border-0 bg-background transition-opacity duration-200 ${covered ? 'opacity-0' : ''}`}
        />

        {!playback.ready && <Waiting ground={opensOn} onRetry={() => setLoad((l) => ({ ...l, n: l.n + 1 }))} />}

        {/* The name sits over the stage until the docs take it. On its own panel, because
            the demo page behind it brings its own colours. */}
        <div className={`absolute top-6 left-6 transition-opacity duration-300 sm:top-8 sm:left-8 ${showDocs ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
          <div data-on={ground} className="stage-panel rounded-[14px] border border-border bg-background/95 px-4 py-3 backdrop-blur-xl [--away:-10px]">
            <Link href="/transitions" className="footer-link text-sm text-foreground/60">
              All transitions
            </Link>
            <h1 className="mt-1 font-heading text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] leading-none tracking-[-0.015em]">{name}</h1>
          </div>
        </div>
      </div>

      {/* Controls, in an island over the stage. */}
      <div className={`stage-island pointer-events-none bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] z-40 flex justify-center px-4 ${showDocs ? 'stage-island-aside' : ''}`}>
        <div data-on={ground} className="stage-panel pointer-events-auto relative max-w-full rounded-[16px] border border-border bg-background/95 backdrop-blur-xl [--away:16px]">
          {/* The style, over the controls: a look, then a colour. No need to open anything. */}
          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto border-b border-border p-1.5">
            <Looks t={t} values={values} onChange={setValues} className="gap-1" pill="h-9 rounded-[10px] px-3 text-[14px]" />
            <Colours t={t} values={values} onChange={setValues} />
          </div>
          <div className="flex items-center justify-center gap-1 p-1.5">
            {!showDocs && (
              <>
                <Tip content="Read the docs">
                  <button
                    ref={opener}
                    type="button"
                    onClick={() => setShowDocs(true)}
                    aria-label="Show docs"
                    className="nav-control flex h-10 items-center gap-2 rounded-[10px] bg-foreground/[0.06] px-3 text-sm"
                  >
                    <PanelLeftOpen className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Show docs</span>
                  </button>
                </Tip>
                <span className="mx-0.5 h-6 w-px bg-border" />
              </>
            )}

            <Tip content="Play it again">
              <IconButton label="Play the transition" onClick={replay}>
                <Play />
              </IconButton>
            </Tip>
            {controls.length > 0 && (
              <Tip content="Fiddle with it">
                <IconButton label="Customise this transition" aria-expanded={showProps} onClick={() => setShowProps((v) => !v)} className={showProps ? 'bg-foreground/[0.1]' : ''}>
                  <Settings2 />
                </IconButton>
              </Tip>
            )}
            <CopyMenu slug={slug} />

            <span className="mx-0.5 h-6 w-px bg-border" />

            <Tip content={prev.name}>
              <Link href={`/transitions/${prev.slug}`} aria-label={`Previous: ${prev.name}`} className="nav-control grid size-10 place-items-center rounded-[10px]">
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Link>
            </Tip>
            <Tip content={next.name}>
              <Link href={`/transitions/${next.slug}`} aria-label={`Next: ${next.name}`} className="nav-control grid size-10 place-items-center rounded-[10px]">
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </Tip>
          </div>

          {showProps && controls.length > 0 && (
            <div
              data-lenis-prevent
              className="stage-props absolute right-0 bottom-full mb-2 max-h-[min(60vh,30rem)] w-[min(92vw,24rem)] overflow-y-auto rounded-[16px] border border-border bg-popover text-popover-foreground"
            >
              <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
                <h2 className="text-sm">Customise</h2>
                <button type="button" onClick={reset} className="footer-link text-sm text-foreground/50">
                  Reset
                </button>
              </div>
              <Customize controls={controls} values={values} swatches={t.swatches} onChange={setValues} onReset={reset} stacked bare />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
