import { Poster, Small, Word } from '@/components/site/poster'
import { lightLetters } from '@/lib/poster-letters-light'

type Title = { text: string; x: number; y: number; size: number }
/** The light a window throws: its near top corner, one pane, and the bars between. */
type Light = { x: number; y: number; pane: [w: number, h: number]; bar: number; cols: number; rows: number; blur: number }
type Tone = { shade: string; sun: [near: string, far: string]; rim: string; cast: string }

/** The panes fall away at the angle Light's own edge lies at, so one sweeps along the other. */
const FALL = Math.tan((33 * Math.PI) / 180)

const SHUT = 'M0 4C-40 -4 -50 -58 -30 -116C-20 -100 -10 -96 0 -126C10 -96 20 -100 30 -116C50 -58 40 -4 0 4Z'
const OPEN = 'M0 4C-52 2 -84 -42 -98 -104C-66 -96 -48 -78 -36 -62C-28 -90 -14 -108 0 -122C14 -108 28 -90 36 -62C48 -78 66 -96 98 -104C84 -42 52 2 0 4Z'

/** Three tulips in a bottle, standing on 0, 0. In the morning they are shut; by evening they have opened and begun to go over. */
function Tulips({ gone = false }: { gone?: boolean }) {
  const stems: [path: string, x: number, y: number, turn: number, size: number][] = gone
    ? [
        ['M-4 -190C-20 -330 -60 -460 -150 -470C-190 -472 -212 -446 -218 -412', -218, -416, 188, 0.86],
        ['M2 -190C6 -330 0 -450 14 -560', 14, -556, 8, 1],
        ['M6 -190C26 -300 60 -400 128 -424C160 -434 182 -420 194 -398', 192, -402, 142, 0.86],
      ]
    : [
        ['M-4 -190C-12 -300 -40 -390 -76 -470', -76, -466, -20, 0.9],
        ['M2 -190C6 -330 0 -450 8 -570', 8, -566, 3, 1],
        ['M6 -190C18 -290 48 -350 84 -410', 84, -406, 26, 0.84],
      ]
  return (
    <>
      <path d="M-56 0C-62 -60 -60 -112 -50 -136C-40 -160 -21 -168 -21 -198V-226H-26V-240H26V-226H21V-198C21 -168 40 -160 50 -136C60 -112 62 -60 56 0Z" />
      {/* What the glass and the water let through. */}
      <path d="M-36 -14C-42 -60 -40 -100 -32 -122C-24 -112 -22 -60 -22 -14ZM8 -14C14 -50 28 -70 38 -92C42 -60 40 -34 36 -14Z" fill="#fff" opacity={0.55} />
      <path d={gone ? 'M-6 -200C-60 -250 -150 -290 -196 -236C-206 -222 -208 -200 -204 -184C-176 -226 -90 -224 6 -196Z' : 'M-8 -200C-60 -260 -130 -320 -150 -440C-100 -390 -20 -320 8 -200Z'} />
      <path d={gone ? 'M-4 -200C50 -290 110 -330 176 -300C120 -300 60 -260 14 -196Z' : 'M-6 -200C40 -270 90 -310 150 -350C130 -290 70 -230 12 -196Z'} />
      {stems.map(([d, x, y, turn, size]) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#000" strokeWidth={13} />
          <path d={gone ? OPEN : SHUT} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} />
        </g>
      ))}
    </>
  )
}

/** The end of a branch outside, hanging in from the top right corner at 0, 0. */
function Branch() {
  const leaves: [x: number, y: number, turn: number, size: number][] = [
    [-40, 6, 214, 0.8], [-70, 12, 146, 0.75], [-112, 20, 206, 0.95], [-150, 28, 140, 0.85], [-190, 38, 204, 1], [-226, 48, 142, 0.85], [-268, 62, 202, 0.9], [-300, 76, 150, 0.8], [-326, 90, 182, 0.8],
  ]
  return (
    <>
      <path d="M30 -10C-90 10 -230 40 -330 92" fill="none" stroke="#000" strokeWidth={8} />
      {leaves.map(([x, y, turn, size]) => (
        <path key={x} d="M0 0C24 -24 66 -28 108 0C66 20 24 18 0 0Z" transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} />
      ))}
    </>
  )
}

/** Fine plaster, as a tile, so the browser draws it once and not for every pixel of the wall. */
const PLASTER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -.6"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>',
)}`

/**
 * A title standing a little off a wall in the shade, and the sun through a
 * window across it. The letters are there all along; they are only dark, and
 * only throw a shadow, where the light is. What stands in the window is in the
 * light too, and takes the letters back into the shade where it crosses them.
 */
function Wall({ id, words, light: l, tone, gone }: { id: string; words: Title[]; light: Light; tone: Tone; gone?: boolean }) {
  const [w, h] = l.pane
  const wide = l.cols * (w + l.bar) - l.bar
  const high = l.rows * (h + l.bar) - l.bar
  const panes = Array.from({ length: l.cols * l.rows }, (_, i) => `M${(i % l.cols) * (w + l.bar)} ${Math.floor(i / l.cols) * (h + l.bar)}h${w}v${h}h${-w}Z`).join('')
  const title = words.map((t) => <Word key={t.text} {...t} cut={lightLetters} />)
  const all = { x: -600, y: -900, width: 3000, height: 3000 }
  const near = { x: l.x - 160, y: l.y - 160, width: wide + 320, height: high + wide * FALL + 320 }
  const lean = `matrix(1 ${FALL.toFixed(4)} 0 1 ${l.x} ${l.y})`
  const off = words[0].size * 0.045
  const thing = high / 850
  return (
    <>
      <defs>
        {([['soft', l.blur], ['thing', l.blur * 0.4], ['far', l.blur * 0.95], ['spill', l.blur * 8]] as const).map(([name, by]) => (
          <filter key={name} id={`${id}-${name}`} filterUnits="userSpaceOnUse" {...near}>
            <feGaussianBlur stdDeviation={by} />
          </filter>
        ))}
        <filter id={`${id}-cast`}>
          <feGaussianBlur stdDeviation={off * 0.2} />
        </filter>
        <linearGradient id={`${id}-sun`} gradientUnits="userSpaceOnUse" x1={l.x} y1={l.y} x2={l.x + wide} y2={l.y + high + wide * FALL}>
          <stop offset="0.1" stopColor={tone.sun[0]} />
          <stop offset="0.9" stopColor={tone.sun[1]} />
        </linearGradient>
        <linearGradient id={`${id}-room`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1500" y2="1100">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor={tone.cast} stopOpacity="0" />
          <stop offset="1" stopColor={tone.cast} stopOpacity="0.22" />
        </linearGradient>
        <pattern id={`${id}-plaster`} width="240" height="240" patternUnits="userSpaceOnUse">
          <image href={PLASTER} width="240" height="240" />
        </pattern>
        <mask id={`${id}-window`} maskUnits="userSpaceOnUse" {...near}>
          <g filter={`url(#${id}-soft)`}>
            <g transform={lean}>
              <path d={panes} fill="#fff" />
            </g>
          </g>
          <g filter={`url(#${id}-thing)`} opacity={0.8}>
            {/* Leaning as far as the panes do, a bottle stops looking like one. */}
            <g transform={`matrix(${(thing * (w / h > 1.8 ? 1.15 : 1)).toFixed(3)} ${(FALL * 0.3 * thing).toFixed(3)} 0 ${thing.toFixed(3)} ${l.x + w * 0.56} ${(l.y + high + w * 0.56 * FALL).toFixed(1)})`}>
              <Tulips gone={gone} />
            </g>
          </g>
          <g filter={`url(#${id}-far)`} opacity={0.6}>
            <g transform={`${lean} translate(${wide} 0) scale(${(thing * 1.5).toFixed(3)})`}>
              <Branch />
            </g>
          </g>
        </mask>
      </defs>
      <rect {...all} fill={`url(#${id}-room)`} />
      {/* The light the wall itself gives back, round the edge of the bright part. */}
      <g filter={`url(#${id}-spill)`} opacity={0.3}>
        <path d={panes} transform={lean} fill={tone.rim} />
      </g>
      <g color={tone.shade}>{title}</g>
      <g mask={`url(#${id}-window)`}>
        <rect {...near} fill={`url(#${id}-sun)`} />
        <g color={tone.cast} opacity={0.38} transform={`translate(${off} ${off * FALL})`} filter={`url(#${id}-cast)`}>{title}</g>
        {title}
      </g>
      <rect {...all} fill={`url(#${id}-plaster)`} opacity={0.1} />
    </>
  )
}

/** The two titles end in the same four letters, and those do not move between the pages. */
const SHIFT = (['M', 'o', 'r'].reduce((w, c) => w + lightLetters[c][0], 0) - ['E', 'v', 'e'].reduce((w, c) => w + lightLetters[c][0], 0)) / 1000

const morning: Tone = { shade: '#949da0', sun: ['#fffdf6', '#fbf1dc'], rim: '#f6ecd6', cast: '#59636b' }
const early = ['One room,', 'before anyone is up.']
const matinee = 'Daily at eleven'

/** Light's first page. */
export function Morning({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Morning"
      bg="#c8cecf"
      ink="#1d2226"
      wide={
        <>
          <Wall id="mo-w" tone={morning} words={[{ text: 'Morning', x: 24, y: 655, size: 510 }]} light={{ x: 330, y: -130, pane: [400, 262], bar: 28, cols: 2, rows: 3, blur: 7 }} />
          <Small lines={[...early, '', matinee]} x={50} y={135} />
        </>
      }
      mid={
        <>
          <Wall id="mo-m" tone={morning} words={[{ text: 'Morning', x: 20, y: 640, size: 408 }]} light={{ x: 264, y: -40, pane: [320, 226], bar: 24, cols: 2, rows: 3, blur: 6 }} />
          <Small lines={[...early, '', matinee]} x={46} y={145} />
        </>
      }
      tall={
        <>
          <Wall id="mo-t" tone={morning} words={[{ text: 'Morn', x: 20, y: 560, size: 392 }, { text: 'ing', x: 20, y: 920, size: 392 }]} light={{ x: 150, y: 90, pane: [280, 250], bar: 22, cols: 2, rows: 3, blur: 6 }} />
          <Small lines={[...early, matinee]} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}

const evening: Tone = { shade: '#8f716a', sun: ['#ffdcab', '#ffbd80'], rim: '#f3a874', cast: '#6b3a35' }
const late = ['The same room,', 'ten hours on.']
const last = 'Daily at nine'

/** Light's second page. The sun has come round, so the light is longer, lower and warmer. */
export function Evening({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Evening"
      bg="#bb9f97"
      ink="#33191a"
      wide={
        <>
          <Wall id="ev-w" tone={evening} gone words={[{ text: 'Evening', x: 24 + SHIFT * 510, y: 655, size: 510 }]} light={{ x: 760, y: 10, pane: [480, 214], bar: 28, cols: 2, rows: 3, blur: 10 }} />
          <Small lines={[...late, '', last]} x={50} y={135} />
        </>
      }
      mid={
        <>
          <Wall id="ev-m" tone={evening} gone words={[{ text: 'Evening', x: 20 + SHIFT * 408, y: 640, size: 408 }]} light={{ x: 608, y: 70, pane: [384, 190], bar: 24, cols: 2, rows: 3, blur: 8 }} />
          <Small lines={[...late, '', last]} x={46} y={145} />
        </>
      }
      tall={
        <>
          <Wall id="ev-t" tone={evening} gone words={[{ text: 'Even', x: 20, y: 560, size: 392 }, { text: 'ing', x: 20, y: 920, size: 392 }]} light={{ x: 190, y: 150, pane: [310, 210], bar: 22, cols: 2, rows: 3, blur: 8 }} />
          <Small lines={[...late, last]} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}
