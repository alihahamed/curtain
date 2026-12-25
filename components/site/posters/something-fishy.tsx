import { Poster, Small, Word } from '@/components/site/poster'

const INK = '#3a1247'
const SKIN = '#ff7fae'
const PALE = '#ffd3e2'
const FIN = '#e0427f'

/** Rows of scales, as far as the body goes. Each is a half circle, and every other row is set half a scale along. */
const SCALES = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: 9 }, (_, col) => [-270 + col * 52 + (row % 2) * 26, -136 + row * 34] as const),
)
  .flat()
  .filter(([x, y]) => x < 130 && (x / 372) ** 2 + (y / 168) ** 2 < 0.72)

/** Swimming right, centred on 0,0, about a thousand long. */
function Fish({ x, y, k = 1, turn = 0 }: { x: number; y: number; k?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* Tail and fins go behind. */}
      <path d="M-330 0 C-400 -40 -470 -150 -560 -176 C-540 -90 -520 -40 -486 0 C-520 40 -540 90 -560 176 C-470 150 -400 40 -330 0Z" fill={FIN} />
      <path d="M-180 -140 C-130 -250 0 -276 110 -236 C90 -200 90 -180 104 -160Z" fill={FIN} />
      <path d="M-90 150 C-70 230 0 270 70 268 C50 226 60 190 84 160Z" fill={FIN} />
      <path d="M-380 0 C-290 -120 -130 -186 60 -180 C240 -174 380 -108 452 -22 L406 6 L446 44 C370 124 230 178 60 180 C-130 182 -290 116 -380 0Z" fill={SKIN} />
      <path d="M-330 40 C-230 134 -100 180 60 180 C230 178 370 124 446 44 C330 104 200 124 60 118 C-100 112 -220 90 -330 40Z" fill={PALE} />
      <path d={SCALES.map(([sx, sy]) => `M${sx} ${sy}a26 26 0 0 0 52 0`).join('')} stroke={INK} strokeWidth={7} />
      {/* Gill, fin, eye. The look is the whole plot. */}
      <path d="M196 -142 C148 -60 148 60 196 142" stroke={INK} strokeWidth={14} />
      <path d="M150 24 C90 40 40 84 34 140 C92 142 142 110 162 60Z" fill={FIN} />
      <circle cx={300} cy={-54} r={52} fill="#fffaf0" />
      <circle cx={316} cy={-46} r={24} fill={INK} />
      <path d="M240 -108 C270 -128 326 -128 356 -92" stroke={INK} strokeWidth={16} />
      <path d="M406 6 L340 14" stroke={INK} strokeWidth={12} />
    </g>
  )
}

/** Cutout's second page: something big enough to know from any piece of it. */
export function SomethingFishy({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Something Fishy"
      bg="#ffd23f"
      ink={INK}
      wide={
        <>
          <Word text="Something" x={46} y={376} size={380} />
          <Word text="fishy" x={46} y={748} size={470} />
          <Fish x={1350} y={664} k={0.82} turn={-7} />
          <Small lines={['A small village, one very', 'large fish, and nobody', 'saw a thing.', '', '6 to 29 July, main stage']} x={1450} y={150} />
        </>
      }
      mid={
        <>
          <Word text="Something" x={42} y={362} size={366} />
          <Word text="fishy" x={42} y={776} size={420} />
          <Fish x={1064} y={606} k={0.67} turn={-9} />
          <Small lines={['A small village, one very large fish, and nobody saw a thing.', '6 to 29 July, main stage']} x={46} y={418} />
        </>
      }
      tall={
        <>
          <Word text="Something" x={42} y={330} size={226} />
          <Fish x={470} y={550} k={0.74} turn={-14} />
          <Word text="fishy" x={42} y={1050} size={450} />
          <Small lines={['One very large fish, and nobody', 'saw a thing. 6 to 29 July.']} x={48} y={1186} size={28} />
        </>
      }
    />
  )
}
