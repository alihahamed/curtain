import { Poster, Small, Word } from '@/components/site/poster'
import { lightLetters } from '@/lib/poster-letters-light'

const INK = '#171b20'

/**
 * The title on an unlit stage, and one lamp. What is outside it is only just
 * there; what is inside it is all anybody can see.
 */
function Lamp({ id, words, x, y, r, from, top = -60 }: { id: string; words: { text: string; x: number; y: number; size: number }[]; x: number; y: number; r: number; from: number; top?: number }) {
  // The two sides of the beam touch the pool where a line from the lamp would.
  const away = Math.hypot(from - x, y - top)
  const spread = Math.acos(r / away)
  const back = Math.atan2(top - y, from - x)
  const touch = [back - spread, back + spread].map((a) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`)
  return (
    <>
      <defs>
        <clipPath id={`${id}-pool`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <g opacity={0.09}>
        {words.map((w) => (
          <Word key={w.text} {...w} cut={lightLetters} />
        ))}
      </g>
      <path d={`M${from} ${top} L${touch[0]} L${touch[1]}Z`} fill={`url(#${id}-beam)`} />
      <circle cx={x} cy={y} r={r} fill="#fff" />
      <g clipPath={`url(#${id}-pool)`}>
        {words.map((w) => (
          <Word key={w.text} {...w} cut={lightLetters} />
        ))}
      </g>
    </>
  )
}

const about = ['Nine years in the wings.', 'Tonight the lead has a cold.']
const when = '6 to 29 November, main stage'

/** Light's second page. */
export function Understudy({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Understudy"
      bg="#d3dbe2"
      ink={INK}
      wide={
        <>
          <Lamp id="us-w" words={[{ text: 'Understudy', x: 36, y: 570, size: 352 }]} x={1171} y={478} r={268} from={1480} />
          <Small lines={[...about, '', when]} x={50} y={690} />
        </>
      }
      mid={
        <>
          <Lamp id="us-m" words={[{ text: 'Understudy', x: 34, y: 550, size: 280 }]} x={937} y={477} r={214} from={1190} />
          <Small lines={[...about, '', when]} x={46} y={690} />
        </>
      }
      tall={
        <>
          <Lamp id="us-t" words={[{ text: 'Under', x: 38, y: 540, size: 316 }, { text: 'study', x: 38, y: 840, size: 316 }]} x={452} y={746} r={206} from={900} top={-600} />
          <Small lines={[...about, when]} x={46} y={1080} size={28} />
        </>
      }
    />
  )
}
