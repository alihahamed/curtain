import { Poster, Small, Word } from '@/components/site/poster'

const HEART = 'M0 92 C-30 58 -104 18 -104 -36 C-104 -76 -74 -96 -48 -96 C-24 -96 -8 -82 0 -62 C8 -82 24 -96 48 -96 C74 -96 104 -76 104 -36 C104 18 30 58 0 92Z'
const KEYHOLE = 'M-28 18 A62 62 0 1 1 28 18 L50 100 H-50Z'
const TICKET = 'M-130 -78 H130 V-28 A28 28 0 0 0 130 28 V78 H-130 V28 A28 28 0 0 0 -130 -28Z'
const FLOWER =
  Array.from({ length: 90 }, (_, i) => {
    const a = (i / 90) * 2 * Math.PI
    const r = 80 + 24 * Math.cos(5 * a)
    return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(0)} ${(r * Math.sin(a)).toFixed(0)}`
  }).join('') + 'Z'

/** One lost thing, on a hook. The string is as long as it needs to be to hang the thing level with the others. */
function Hung({ d, x, y, k, turn, fill, drop }: { d: string; x: number; y: number; k: number; turn: number; fill: string; drop: number }) {
  return (
    <>
      <path d={`M${x - 11} -8 v10 a11 11 0 1 0 22 0`} fill="none" stroke="#fff3d2" strokeWidth={6} strokeLinecap="round" />
      <path d={`M${x} 14 V${y - drop}`} stroke="#fff3d2" strokeWidth={5} />
      <path d={d} fill={fill} transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`} />
    </>
  )
}

/** The rail in the cloakroom, running off the page. Three things on it, evenly spaced, and one ticket. */
function Rail({ x, y, k, gap }: { x: number; y: number; k: number; gap: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M-${gap * 0.42} -8 H4000`} stroke="#fff3d2" strokeWidth={12} strokeLinecap="round" />
      <Hung d={FLOWER} x={0} y={168} k={1.06} turn={-18} drop={84} fill="#ff9ec4" />
      <circle cx={0} cy={168} r={29} fill="#ffb400" />
      <Hung d={HEART} x={gap} y={172} k={1.02} turn={0} drop={60} fill="#ff4a1c" />
      <g transform={`translate(${gap} 178) rotate(-7)`}>
        <path d={TICKET} fill="#ffb400" transform="scale(0.76 0.5)" />
        <text textAnchor="middle" y={7} fontSize={21} fill="#0d5a45">
          slightly used
        </text>
      </g>
      <Hung d={KEYHOLE} x={gap * 2} y={166} k={1} turn={0} drop={98} fill="#7fc4ff" />
    </g>
  )
}

const about = ['A cloakroom, a bad winter, and', 'everything anyone ever left behind.', '3 to 28 May, main stage']

/** Cutout's first page: the shapes it is about to be cut into, waiting to be claimed. */
export function LostProperty({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Lost Property"
      bg="#0d5a45"
      ink="#fff3d2"
      wide={
        <>
          <Word text="Lost" x={46} y={376} size={380} />
          <Rail x={890} y={124} k={1} gap={330} />
          <Word text="property" x={46} y={742} size={540} />
          <Small lines={about} x={272} y={796} />
        </>
      }
      mid={
        <>
          <Word text="Lost" x={42} y={376} size={380} />
          <Rail x={760} y={126} k={0.92} gap={278} />
          <Word text="property" x={42} y={748} size={440} />
          <Small lines={about} x={232} y={800} />
        </>
      }
      tall={
        <>
          <Word text="Lost" x={40} y={400} size={420} />
          <Rail x={160} y={500} k={0.98} gap={296} />
          <Word text="property" x={40} y={1010} size={268} />
          <Small lines={about} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}
