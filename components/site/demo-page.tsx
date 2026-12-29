import Link from 'next/link'
import { Suspense, type ReactNode } from 'react'
import { preload } from 'react-dom'
import { DemoLight } from '@/components/site/demo-light'
import { AutoAdvance } from '@/components/site/auto-advance'
import { PreviewProbe, type Ground } from '@/components/site/preview-probe'
import type { Light } from '@/lib/demo-shader'

type Layout = 'centre' | 'frame' | 'split'
/** Which layout and light each transition is shown on, and the two headlines. Neighbours in the gallery share neither. `paper` keeps both pages light, for a transition that is a dark shape, and `then` gives the second its own layout so they are still told apart. */
const demos: Record<string, { layout: Layout; light: Light; evening: string; morning: string; then?: Layout; paper?: true }> = {
  block: { layout: 'centre', then: 'split', paper: true, light: 'iris', evening: 'One switch, one lamp', morning: 'Nothing else to press' },
  corner: { layout: 'split', light: 'amber', evening: 'For the dark corner', morning: 'For the good chair' },
  swing: { layout: 'frame', light: 'blue', evening: 'Tilts where you look', morning: 'Folds away by day' },
  steps: { layout: 'centre', light: 'copper', evening: 'Light for the stairs', morning: 'One step at a time' },
  folder: { layout: 'frame', light: 'violet', evening: 'Everything in its place', morning: 'Easy to find again' },
  light: { layout: 'centre', light: 'copper', evening: 'Good light for bad weather', morning: 'Mornings need less of it' },
  bands: { layout: 'centre', light: 'teal', evening: 'Evenings, lit properly', morning: 'Mornings, left alone' },
  cutout: { layout: 'split', light: 'amber', evening: 'One lamp per corner', morning: 'Some corners can wait' },
  bang: { layout: 'centre', light: 'amber', evening: 'Switches with a snap', morning: 'On before you blink' },
  burst: { layout: 'frame', light: 'blue', evening: 'Stay up a little later', morning: 'Get up a little slower' },
  tear: { layout: 'split', light: 'violet', evening: 'Shades made of paper', morning: 'Or linen, for daylight' },
  spaces: { layout: 'frame', light: 'copper', evening: 'The room next door', morning: 'And the one after' },
  dither: { layout: 'split', light: 'teal', evening: 'Dim is a setting', morning: 'So is off' },
  concertina: { layout: 'frame', light: 'violet', evening: 'Folds flat, ships small', morning: 'Opens up, stays put' },
  riser: { layout: 'centre', light: 'blue', evening: 'Low lamps, high ceilings', morning: 'High shelves, low sun' },
  crayon: { layout: 'centre', light: 'iris', evening: 'Drawn by hand first', morning: 'Then made forty times' },
}

const said = {
  evening: { text: 'Lamps made slowly, for rooms you stay in after dark.', button: 'See the lamps', thing: 'Tall one, ash', about: 'Dims to nearly nothing', price: '£240' },
  morning: { text: 'The same lamps, turned down. Most of them go very low.', button: 'See the rooms', thing: 'Short one, oak', about: 'Good beside a kettle', price: '£180' },
}

const pages = ['Lamps', 'Rooms', 'Journal']

/** What the first of a transition's two pages is printed on. */
export const opensOn = (slug: string): Ground => (demos[slug]?.paper ? 'paper' : 'dark')

/**
 * A page for the preview frames: the front of a lamp shop that does not exist,
 * in one of three layouts, in the site's own type and colours. The first page
 * is evening and dark, the second morning and paper, so there is no missing the
 * moment one becomes the other. Sizes are in shares of the frame, so it reads
 * the same in a card and across a whole screen (globals.css, .demo).
 *
 * The whole page is one link, so a click anywhere turns it.
 */
export function DemoPage({ slug, second = false }: { slug: string; second?: boolean }) {
  const demo = demos[slug]
  const { light, ...titles } = demo
  const layout = (second && demo.then) || demo.layout
  const paper = second || !!demo.paper
  const time = second ? 'morning' : 'evening'
  const { text, button, thing, about, price } = said[time]
  const href = `/preview/${slug}${second ? '' : '/b'}`
  /** Two sizes. The dots turn to plaid if the browser is left to shrink them into a card. */
  const image = (dark: boolean) => {
    const file = `/demo/${light}-${dark ? 'dark' : 'light'}`
    return { src: `${file}.avif`, srcSet: `${file}-small.avif 512w, ${file}.avif 1600w` }
  }
  // The next page has to arrive with its picture already in it.
  const next = image(second && !demo.paper)
  preload(next.src, { as: 'image', imageSrcSet: next.srcSet, imageSizes: '100vw' })

  const action = (words: string) => <span className="demo-button">{words}</span>
  const picture = (
    <div className="demo-light">
      {/* eslint-disable-next-line @next/next/no-img-element -- already small, and it must be decoded in the frame the page appears */}
      <img {...image(!paper)} sizes="100vw" alt="" decoding="sync" fetchPriority="high" />
      <DemoLight light={light} dark={!paper} />
    </div>
  )
  const nav = pages.map((p) => <span key={p}>{p}</span>)
  const title = <h1>{titles[time]}</h1>

  const body: Record<Layout, ReactNode> = {
    centre: (
      <>
        {picture}
        <header>
          <b>Halden</b>
          <nav>{nav}</nav>
          {action('Visit')}
        </header>
        <div className="demo-words">
          {title}
          <p>{text}</p>
          {action(button)}
        </div>
      </>
    ),
    frame: (
      <>
        <div className="demo-picture">
          {picture}
          <header>
            <b>Halden</b>
            <nav>{nav}</nav>
          </header>
        </div>
        <div className="demo-words">
          {title}
          <div>
            <p>{text}</p>
            {action(button)}
          </div>
        </div>
      </>
    ),
    split: (
      <>
        <div className="demo-picture">
          {picture}
          <div className="demo-thing">
            <span>
              {thing}
              <small>{about}</small>
            </span>
            {price}
          </div>
        </div>
        <div className="demo-words">
          <header>
            <b>Halden</b>
            <nav>{nav}</nav>
          </header>
          <div>
            {title}
            <p>{text}</p>
            {action(button)}
          </div>
        </div>
      </>
    ),
  }

  const cls = `demo demo-${layout} ${paper ? 'demo-paper' : ''}`
  return (
    <>
      <Link href={href} className={cls} aria-label={titles[time]}>
        {body[layout]}
      </Link>
      <Suspense>
        <AutoAdvance href={href} />
      </Suspense>
      <PreviewProbe ground={paper ? 'paper' : 'dark'} />
    </>
  )
}
