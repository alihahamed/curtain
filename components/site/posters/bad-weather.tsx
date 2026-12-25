import { Letter, Poster, Small, measure } from '@/components/site/poster'

const INK = '#14213d'

/** Blown inside out. The middle of the canopy is at 0,0, with the stick below it. */
function Umbrella({ x, y, k = 1, turn = 0 }: { x: number; y: number; k?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 -10 V196 a34 34 0 0 1 -68 0 v-14" stroke="#fff" strokeWidth={19} />
      <path d="M0 0 C-96 -4 -196 -72 -224 -168 Q-176 -140 -134 -186 Q-72 -144 0 -196 Q72 -144 134 -186 Q176 -140 224 -168 C196 -72 96 -4 0 0Z" fill="#e5383b" />
      <path d="M0 0 C-54 -20 -112 -96 -134 -186 Q-72 -144 0 -196Z M0 0 C54 -20 112 -96 134 -186 Q176 -140 224 -168 C196 -72 96 -4 0 0Z" fill="#c02430" />
      <path d="M0 -196 v-22 M-134 -186 l-7 -20 M134 -186 l7 -20 M-224 -168 l-14 -14 M224 -168 l14 -14" stroke={INK} strokeWidth={9} />
    </g>
  )
}

/** Rain driven across the whole page. It stays off one patch, left to right and top to bottom, where the small print is. */
function Rain({ width, height, dry: [l, r, t, b] }: { width: number; height: number; dry: [number, number, number, number] }) {
  const d = Array.from({ length: 34 }, (_, i) => {
    const x = ((i * 397) % (width + 300)) - 150
    const y = ((i * 211) % (height + 200)) - 100
    if (x + 150 > l && x < r && y > t && y - 56 < b) return ''
    return `M${x} ${y}l${90 + (i % 3) * 30} ${-(34 + (i % 3) * 11)}`
  }).join('')
  return <path d={d} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={6} strokeLinecap="round" />
}

/**
 * A word in a wind that is stronger the further along it gets: every letter is
 * lifted, leant and carried a little more than the one before.
 */
function Gust({ text, x, y, size, drift, lift, lean, power = 2.2 }: { text: string; x: number; y: number; size: number; drift: number; lift: number; lean: number; power?: number }) {
  return [...text].map((c, i) => {
    const t = (i / (text.length - 1)) ** power
    return <Letter key={i} c={c} x={x + measure(text.slice(0, i), size) + drift * t} y={y - lift * t} size={size} turn={lean * t} />
  })
}

/** Bands' first page: the weather, taking the title with it. */
export function BadWeather({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Bad Weather"
      bg="#a9cbe0"
      ink={INK}
      wide={
        <>
          <Rain width={1800} height={900} dry={[1380, 1800, 600, 820]} />
          <Gust text="Bad" x={46} y={372} size={390} drift={26} lift={14} lean={7} power={1.6} />
          <Gust text="weather" x={46} y={770} size={450} drift={290} lift={214} lean={24} />
          <Umbrella x={1622} y={268} k={0.56} turn={24} />
          <Small lines={['A pier, a brass band,', 'and a forecast nobody', 'would listen to.', '', '8 to 31 August']} x={1420} y={646} />
        </>
      }
      mid={
        <>
          <Rain width={1440} height={900} dry={[640, 940, 130, 310]} />
          <Gust text="Bad" x={42} y={366} size={380} drift={26} lift={14} lean={7} power={1.6} />
          <Gust text="weather" x={42} y={770} size={390} drift={170} lift={230} lean={24} />
          <Umbrella x={1262} y={274} k={0.55} turn={24} />
          <Small lines={['A pier, a brass band,', 'and a forecast nobody', 'would listen to.', '', '8 to 31 August']} x={660} y={170} />
        </>
      }
      tall={
        <>
          <Rain width={900} height={1250} dry={[0, 700, 1040, 1140]} />
          <Gust text="Bad" x={40} y={420} size={420} drift={30} lift={16} lean={8} power={1.6} />
          <Gust text="weather" x={36} y={960} size={262} drift={70} lift={220} lean={26} />
          <Umbrella x={756} y={470} k={0.62} turn={20} />
          <Small lines={['A pier, a brass band, and a forecast', 'nobody would listen to. 8 to 31 August.']} x={44} y={1080} size={28} />
        </>
      }
    />
  )
}
