import type { ReactNode } from 'react'
import { Letter, Poster, Small, measure } from '@/components/site/poster'

const BG = '#0d5a45'
const INK = '#fff3d2'

const HEART = 'M0 100 C-34 62 -118 18 -118 -42 C-118 -88 -84 -110 -54 -110 C-28 -110 -10 -94 0 -72 C10 -94 28 -110 54 -110 C84 -110 118 -88 118 -42 C118 18 34 62 0 100Z'
const FLOWER =
  Array.from({ length: 90 }, (_, i) => {
    const a = (i / 90) * 2 * Math.PI - Math.PI / 2
    const r = 80 + 24 * Math.cos(5 * (a + Math.PI / 2))
    return `${i ? 'L' : 'M'}${(r * Math.cos(a)).toFixed(0)} ${(r * Math.sin(a)).toFixed(0)}`
  }).join('') + 'Z'

/** Something on a hook, swinging a little. Drawn hanging from 0,0, and turned about it. */
function Hook({ x, y, drop, swing, children }: { x: number; y: number; drop: number; swing: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing})`}>
      <path d="M0 -20 a13 13 0 1 1 13 13 q-13 4 -13 18" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d={`M0 8 V${drop}`} stroke={INK} strokeWidth={5} />
      <g transform={`translate(0 ${drop})`}>{children}</g>
    </g>
  )
}

/** A letter hung by its top. */
const Hung = ({ c, size }: { c: string; size: number }) => <Letter c={c} x={-measure(c, size) / 2} y={size * 0.67} size={size} />

/** The ticket on the only thing here that is not a letter. */
function Ticket() {
  return (
    <g transform="translate(62 96) rotate(11)">
      <path d="M-4 -40 C-20 -62 -40 -72 -60 -80" fill="none" stroke={INK} strokeWidth={4} />
      <path d="M-20 -26 L0 -40 H168 V40 H0 L-20 26Z" fill="#ffb400" />
      <circle cx={-3} cy={0} r={7} fill={BG} />
      <text x={18} y={8} fontSize={24} fill={BG}>
        slightly used
      </text>
    </g>
  )
}

/** "Lost", hung up letter by letter, with a heart handed in for the o. */
function Lost({ at, y, size, k = 1 }: { at: [number, number, number, number]; y: number; size: number; k?: number }) {
  return (
    <>
      <path d={`M-2000 ${y} H4000`} stroke={INK} strokeWidth={13} />
      <Hook x={at[0]} y={y} drop={30} swing={4}>
        <Hung c="L" size={size} />
      </Hook>
      <Hook x={at[1]} y={y} drop={54} swing={-3}>
        <g transform={`translate(0 ${size * 0.33}) scale(${(size / 330) * k})`}>
          <path d={HEART} fill="#ff4a1c" />
          <Ticket />
        </g>
      </Hook>
      <Hook x={at[2]} y={y} drop={20} swing={5}>
        <g transform={`translate(0 ${-size * 0.13})`}>
          <Hung c="s" size={size} />
        </g>
      </Hook>
      <Hook x={at[3]} y={y} drop={42} swing={-7}>
        <Hung c="t" size={size} />
      </Hook>
    </>
  )
}

/** "property", on the floor under the rail, with a flower dropped where its o was. */
function Property({ x, y, size }: { x: number; y: number; size: number }) {
  const o = x + measure('pr', size)
  const r = size * 0.25
  return [...'property'].map((c, i) => {
    if (i === 2)
      return (
        <g key={i} transform={`translate(${o + size * 0.215} ${y - r * 0.98}) rotate(12) scale(${r / 100})`}>
          <path d={FLOWER} fill="#ff9ec4" />
          <circle r={27} fill="#ffb400" />
        </g>
      )
    // Room for the petals, which stick out further than an o does.
    const shift = i < 2 ? -size * 0.04 : size * 0.07
    return <Letter key={i} c={c} x={x + measure('property'.slice(0, i), size) + shift} y={y} size={size} />
  })
}

const about = ['A cloakroom, a bad winter, and', 'everything anyone ever left behind.', '3 to 28 May, main stage']

/** Cutout's first page: a title with pieces missing, and other shapes in their place. */
export function LostProperty({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Lost Property"
      bg={BG}
      ink={INK}
      wide={
        <>
          <Lost at={[300, 610, 1010, 1330]} y={116} size={370} />
          <Property x={70} y={762} size={518} />
          <Small lines={about} x={290} y={806} />
        </>
      }
      mid={
        <>
          <Lost at={[190, 450, 760, 1040]} y={116} size={360} />
          <Property x={56} y={752} size={432} />
          <Small lines={about} x={236} y={804} />
        </>
      }
      tall={
        <>
          <Lost at={[140, 340, 580, 780]} y={250} size={330} k={0.8} />
          <Property x={46} y={860} size={264} />
          <Small lines={about} x={46} y={1010} size={28} />
        </>
      }
    />
  )
}
