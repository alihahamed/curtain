import { Poster, Small, Word } from '@/components/site/poster'

const INK = '#0f3d37'
const FUR = '#fff6e6'
const GINGER = '#f0883a'

/** Asleep, facing right. Its feet are at 0, so it can be put down on a line. */
function Cat({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* The tail, hanging off whatever it is lying on. */}
      <path d="M60 -34 C-40 -10 -62 70 -34 132 S 30 214 -8 262" stroke={FUR} strokeWidth={46} />
      <path d="M-10 226 C-4 240 -4 252 -8 262" stroke={GINGER} strokeWidth={46} />
      <path d="M-34 96 l-14 -2 M-22 152 l26 -12" stroke={GINGER} strokeWidth={20} />
      <path d="M22 0 C-24 -120 70 -232 250 -226 C372 -222 452 -176 500 -110 L560 0Z" fill={FUR} />
      {/* Stripes, off the spine. */}
      <path d="M150 -206 C142 -170 150 -140 166 -116 M226 -224 C220 -184 228 -150 244 -124 M302 -218 C298 -184 306 -156 320 -132 M88 -168 C78 -138 82 -112 96 -92" stroke={GINGER} strokeWidth={26} />
      {/* Haunch, and a paw put out in front. */}
      <path d="M176 -2 C96 -14 92 -112 176 -122" stroke={INK} strokeWidth={8} />
      <rect x={420} y={-46} width={260} height={46} rx={23} fill={FUR} />
      <path d="M640 -14 v-16 M660 -14 v-14" stroke={INK} strokeWidth={6} />
      {/* The head, down on it. */}
      <path d="M452 -176 L462 -262 L528 -214Z M640 -176 L632 -262 L564 -214Z" fill={FUR} stroke={FUR} strokeWidth={14} />
      <path d="M472 -200 L476 -240 L508 -214Z M620 -200 L618 -240 L586 -214Z" fill={GINGER} />
      <ellipse cx={546} cy={-122} rx={116} ry={98} fill={FUR} />
      <path d="M546 -216 v36 M516 -210 l6 28 M576 -210 l-6 28" stroke={GINGER} strokeWidth={16} />
      <path d="M480 -126 q22 20 44 0 M568 -126 q22 20 44 0" stroke={INK} strokeWidth={9} />
      <path d="M536 -98 h20 l-10 11Z" fill={INK} stroke={INK} strokeWidth={6} />
      <path d="M546 -86 q-12 18 -26 8 M546 -86 q12 18 26 8" stroke={INK} strokeWidth={7} />
      <path d="M444 -96 l-52 -8 M446 -78 l-50 8 M648 -96 l52 -8 M646 -78 l50 8" stroke={INK} strokeWidth={5} />
    </g>
  )
}

/** Three breaths, each further off than the last. */
function Snore({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} color={FUR}>
      <Word text="z" x={0} y={0} size={90} />
      <Word text="z" x={44} y={-58} size={130} />
      <Word text="z" x={106} y={-136} size={180} />
    </g>
  )
}

/** Burst's second page: the last thing anyone wants after a bang. */
export function QuietPlease({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Quiet Please"
      bg="#8fdcc2"
      ink={INK}
      wide={
        <>
          <Word text="Quiet" x={46} y={404} size={424} />
          <Word text="please" x={626} y={744} size={515} />
          <Cat x={1050} y={478} k={0.98} />
          <Snore x={1676} y={244} k={0.52} />
          <Small lines={['A library, a sleeping cat', 'and one very loud guest.', '', '2 to 24 June, studio']} x={50} y={664} />
        </>
      }
      mid={
        <>
          <Word text="Quiet" x={42} y={392} size={410} />
          <Word text="please" x={42} y={752} size={510} />
          <Cat x={690} y={490} k={0.92} />
          <Snore x={1292} y={262} k={0.54} />
          <Small lines={['A library,', 'a sleeping cat', 'and one very', 'loud guest.', '', '2 to 24 June,', 'studio']} x={1212} y={560} />
        </>
      }
      tall={
        <>
          <Word text="Quiet" x={44} y={420} size={440} />
          <Word text="please" x={44} y={960} size={372} />
          <Cat x={170} y={766} k={0.96} />
          <Snore x={774} y={536} k={0.5} />
          <Small lines={['A library, a sleeping cat and one', 'very loud guest. 2 to 24 June, studio.']} x={48} y={1128} size={28} />
        </>
      }
    />
  )
}
