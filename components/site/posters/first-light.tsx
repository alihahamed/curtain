import { Poster, Small, Word, measure } from '@/components/site/poster'
import { lightLetters } from '@/lib/poster-letters-light'

const BG = '#efece6'
const INK = '#23211e'

/** Where the dot of an i sits: how far along the letter and how high, as shares of the size. */
const DOT = { x: lightLetters.i[0] / 2000, y: 0.655 }

/**
 * A line standing on the horizon, with the sun for the dot of one of its i's.
 * Every letter's shadow falls away from it, leaning more the further off it is.
 */
function Risen({ id, text, i, x, y, size, r }: { id: string; text: string; i: number; x: number; y: number; size: number; r: number }) {
  const at = (n: number) => x + measure(text.slice(0, n), size, lightLetters)
  const sun = { x: at(i) + DOT.x * size, y: y - DOT.y * size }
  const k = size / 1000
  return (
    <>
      <defs>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0.2" stopColor="#ff9d5c" />
          <stop offset="1" stopColor="#ffc793" />
        </radialGradient>
        <radialGradient id={`${id}-air`}>
          <stop offset="0" stopColor="#ffb67d" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb67d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BG} stopOpacity="0" />
          <stop offset="0.85" stopColor={BG} />
        </linearGradient>
      </defs>
      <circle cx={sun.x} cy={sun.y} r={r * 5.5} fill={`url(#${id}-air)`} />
      <g opacity={0.2}>
        {[...text].map((c, n) => {
          if (c === ' ') return null
          const middle = at(n) + (lightLetters[c][0] * k) / 2
          const lean = ((middle - sun.x) / size) * 0.62
          return <path key={n} d={lightLetters[c][1]} fill={INK} transform={`matrix(${k} 0 ${(-lean * k).toFixed(5)} ${(-0.8 * k).toFixed(5)} ${at(n).toFixed(1)} ${y})`} />
        })}
      </g>
      <rect x={-2000} y={y} width={6000} height={size * 0.6} fill={`url(#${id}-fade)`} />
      <path d={`M-2000 ${y} H6000`} stroke={INK} strokeWidth={2} />
      <Word text={text} x={x} y={y} size={size} cut={lightLetters} />
      <circle cx={sun.x} cy={sun.y} r={r} fill={`url(#${id}-sun)`} />
    </>
  )
}

const about = ['A bakery, a night bus,', 'and the hour between.']
const when = '2 to 25 October, studio'

/** Light's first page. */
export function FirstLight({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="First Light"
      bg={BG}
      ink={INK}
      wide={
        <>
          <Risen id="fl-w" text="First light" i={7} x={40} y={600} size={428} r={44} />
          <Small lines={[...about, '', when]} x={50} y={160} />
        </>
      }
      mid={
        <>
          <Risen id="fl-m" text="First light" i={7} x={36} y={590} size={342} r={36} />
          <Small lines={[...about, '', when]} x={46} y={160} />
        </>
      }
      tall={
        <>
          <Word text="First" x={40} y={520} size={400} cut={lightLetters} />
          <Risen id="fl-t" text="light" i={1} x={40} y={880} size={400} r={42} />
          <Small lines={[...about, when]} x={46} y={1120} size={28} />
        </>
      }
    />
  )
}
