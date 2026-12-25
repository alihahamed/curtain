import { Letter, Poster, Small, Word, measure } from '@/components/site/poster'

const INK = '#3a1247'
const SKIN = '#ff7fae'
const PALE = '#ffd3e2'
const FIN = '#e0427f'

const MOUTH = '#b3195c'

/** Rows of scales behind the gill, every other one set half a scale along. */
const SCALES = Array.from({ length: 48 }, (_, i) => {
  const row = Math.floor(i / 8)
  return `M${300 + (i % 8) * 74 + (row % 2) * 37} ${-150 + row * 62}a37 37 0 0 0 74 0`
}).join('')

/**
 * The front half of a very large fish, facing left, with its mouth open. The
 * hinge of the jaw is at 0,0 and the rest of it is off the page. It comes in
 * two pieces, so that whatever it is eating can go between them.
 */
const Throat = () => (
  <path d="M100 0 L-300 -230 L-316 -186 C-236 -110 -216 -30 -226 20 C-236 90 -262 140 -300 186 L-270 230Z" fill={MOUTH} />
)
const Head = () => (
  <>
    <path d="M200 -330 C340 -470 620 -520 980 -470 L1300 -200 L240 -260Z" fill={FIN} />
    <path
      d="M40 -14 L-352 -196 C-352 -236 -322 -262 -270 -270 C-90 -326 120 -372 420 -350 C900 -320 1300 -260 1700 -240 V420 C1300 470 760 480 380 410 C120 366 -130 300 -292 252 C-334 238 -344 212 -324 186 L40 22 C70 10 70 -4 40 -14Z"
      fill={SKIN}
    />
    <path d="M-324 186 C-344 212 -334 238 -292 252 C-130 300 120 366 380 410 C760 480 1300 470 1700 420 V300 C1200 340 700 330 380 250 C140 190 -120 130 -200 130Z" fill={PALE} />
    <path d="M-318 -180 l16 44 l22 -26Z M-262 -154 l16 44 l22 -26Z M-206 -127 l16 40 l20 -23Z M-296 174 l20 -46 l20 28Z M-238 146 l20 -42 l18 24Z" fill="#fffaf0" />
    <path d={SCALES} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M246 -244 C160 -120 160 130 246 262" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <circle cx={40} cy={-204} r={84} fill="#fffaf0" />
    <circle cx={6} cy={-186} r={40} fill={INK} />
    <circle cx={-8} cy={-202} r={12} fill="#fffaf0" />
    <path d="M-72 -282 C-20 -320 84 -326 140 -272" fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" />
    <path d="M-292 -224 q16 -12 34 -6" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
  </>
)

/** The last three letters on their way in, each drawn down towards the throat and smaller for it. */
const DOWN = [0.98, 0.78, 0.5]

function Eaten({ x, y, size }: { x: number; y: number; size: number }) {
  // The middle of the mouth, which is what they shrink towards.
  const axis = y - size * 0.31
  let at = x
  return [...'Something'].map((c, i) => {
    const k = DOWN[i - 6] ?? 1
    const here = at
    at += measure(c, size * k) + (i > 6 ? size * 0.02 : 0)
    return <Letter key={i} c={c} x={here} y={axis + (y - axis) * k} size={size * k} turn={i > 6 ? (i - 6) * 5 : 0} />
  })
}

/** The fish with the title in its mouth. The jaw hinges at x, level with the middle of the word. */
function Meal({ x, k, word }: { x: number; k: number; word: { x: number; y: number; size: number } }) {
  const place = `translate(${x} ${(word.y - word.size * 0.31).toFixed(0)}) scale(${k})`
  return (
    <>
      <g transform={place}>
        <Throat />
      </g>
      <Eaten {...word} />
      <g transform={place}>
        <Head />
      </g>
    </>
  )
}

/** Cutout's second page: the title, most of the way down. */
export function SomethingFishy({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Something Fishy"
      bg="#ffd23f"
      ink={INK}
      wide={
        <>
          <Word text="fishy" x={46} y={782} size={346} />
          <Meal x={1384} k={0.92} word={{ x: 46, y: 506, size: 372 }} />
          <Small lines={['A small village, one very', 'large fish, and nobody', 'saw a thing.', '', '6 to 29 July, main stage']} x={760} y={646} />
        </>
      }
      mid={
        <>
          <Word text="fishy" x={42} y={778} size={400} />
          <Meal x={1150} k={0.82} word={{ x: 42, y: 446, size: 306 }} />
          <Small lines={['A small village, one very large', 'fish, and nobody saw a thing.', '6 to 29 July']} x={46} y={142} />
        </>
      }
      tall={
        <>
          <Word text="fishy" x={36} y={1010} size={440} />
          <Meal x={764} k={0.54} word={{ x: 36, y: 470, size: 204 }} />
          <Small lines={['One very large fish, and nobody', 'saw a thing. 6 to 29 July.']} x={44} y={1160} size={28} />
        </>
      }
    />
  )
}
