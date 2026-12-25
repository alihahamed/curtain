import { Poster, Small, Word } from '@/components/site/poster'
import { lightLetters } from '@/lib/poster-letters-light'

type Title = { text: string; x: number; y: number; size: number }
/** The light a window throws: its near top corner, one pane, and the bars between. */
type Light = { x: number; y: number; pane: [w: number, h: number]; bar: number; cols: number; rows: number; blur: number }

/** The panes fall away at the angle Light's own edge lies at, so one sweeps along the other. */
const FALL = Math.tan((33 * Math.PI) / 180)

/**
 * A title on a wall in the shade, and the sun through a window across it. The
 * letters are there all along; they are only dark where the light is.
 */
function Wall({ id, words, light: l, shade, sun }: { id: string; words: Title[]; light: Light; shade: string; sun: string }) {
  const [w, h] = l.pane
  const panes = Array.from({ length: l.cols * l.rows }, (_, i) => {
    const x = l.x + (i % l.cols) * (w + l.bar)
    const y = l.y + Math.floor(i / l.cols) * (h + l.bar) + (x - l.x) * FALL
    return `M${x} ${y.toFixed(1)}l${w} ${(w * FALL).toFixed(1)}v${h}l${-w} ${(-w * FALL).toFixed(1)}Z`
  }).join('')
  const title = words.map((t) => <Word key={t.text} {...t} cut={lightLetters} />)
  const all = { x: -600, y: -900, width: 3000, height: 3000 }
  return (
    <>
      <defs>
        <filter id={`${id}-soft`} filterUnits="userSpaceOnUse" {...all}>
          <feGaussianBlur stdDeviation={l.blur} />
        </filter>
        <mask id={`${id}-window`} maskUnits="userSpaceOnUse" {...all}>
          <path d={panes} fill="#fff" filter={`url(#${id}-soft)`} />
        </mask>
      </defs>
      <g color={shade}>{title}</g>
      <g mask={`url(#${id}-window)`}>
        <rect {...all} fill={sun} />
        {title}
      </g>
    </>
  )
}

/** The two titles end in the same four letters, and those do not move between the pages. */
const SHIFT = (['M', 'o', 'r'].reduce((w, c) => w + lightLetters[c][0], 0) - ['E', 'v', 'e'].reduce((w, c) => w + lightLetters[c][0], 0)) / 1000

const morning = { shade: '#9ba3a5', sun: '#fdfbf4' }
const early = ['One room,', 'before anyone is up.']
const matinee = 'Daily at eleven'

/** Light's first page. */
export function Morning({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Morning"
      bg="#d3d7d6"
      ink="#1d2226"
      wide={
        <>
          <Wall id="mo-w" {...morning} words={[{ text: 'Morning', x: 24, y: 655, size: 510 }]} light={{ x: 330, y: -90, pane: [330, 250], bar: 26, cols: 2, rows: 3, blur: 7 }} />
          <Small lines={[...early, '', matinee]} x={50} y={135} />
        </>
      }
      mid={
        <>
          <Wall id="mo-m" {...morning} words={[{ text: 'Morning', x: 20, y: 640, size: 408 }]} light={{ x: 264, y: -20, pane: [264, 220], bar: 22, cols: 2, rows: 3, blur: 6 }} />
          <Small lines={[...early, '', matinee]} x={46} y={145} />
        </>
      }
      tall={
        <>
          <Wall id="mo-t" {...morning} words={[{ text: 'Morn', x: 20, y: 560, size: 392 }, { text: 'ing', x: 20, y: 920, size: 392 }]} light={{ x: 190, y: 80, pane: [220, 250], bar: 20, cols: 2, rows: 3, blur: 6 }} />
          <Small lines={[...early, matinee]} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}

const evening = { shade: '#997e76', sun: '#ffd3a1' }
const late = ['The same room,', 'ten hours on.']
const last = 'Daily at nine'

/** Light's second page. The sun has come round, so the light is longer, lower and warmer. */
export function Evening({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Evening"
      bg="#c4aca3"
      ink="#33191a"
      wide={
        <>
          <Wall id="ev-w" {...evening} words={[{ text: 'Evening', x: 24 + SHIFT * 510, y: 655, size: 510 }]} light={{ x: 850, y: 60, pane: [430, 190], bar: 26, cols: 2, rows: 3, blur: 10 }} />
          <Small lines={[...late, '', last]} x={50} y={135} />
        </>
      }
      mid={
        <>
          <Wall id="ev-m" {...evening} words={[{ text: 'Evening', x: 20 + SHIFT * 408, y: 640, size: 408 }]} light={{ x: 680, y: 80, pane: [344, 170], bar: 22, cols: 2, rows: 3, blur: 8 }} />
          <Small lines={[...late, '', last]} x={46} y={145} />
        </>
      }
      tall={
        <>
          <Wall id="ev-t" {...evening} words={[{ text: 'Even', x: 20, y: 560, size: 392 }, { text: 'ing', x: 20, y: 920, size: 392 }]} light={{ x: 200, y: 200, pane: [280, 190], bar: 20, cols: 2, rows: 3, blur: 8 }} />
          <Small lines={[...late, last]} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}
