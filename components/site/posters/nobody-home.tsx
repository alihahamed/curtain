import type { ReactNode } from 'react'
import { Poster, Small, Word, measure } from '@/components/site/poster'

/** Where the craters sit and how big they are, as shares of the moon's radius. */
const CRATERS = [
  [-0.42, -0.4, 0.2],
  [0.3, -0.62, 0.11],
  [-0.62, 0.22, 0.12],
  [0.42, 0.2, 0.23],
  [-0.1, 0.52, 0.15],
  [0.02, -0.06, 0.08],
]

function Moon({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x + r * 0.08} cy={y + r * 0.08} r={r} fill="#0c2190" />
      <circle cx={x} cy={y} r={r} fill="#f3dca6" />
      {CRATERS.map(([cx, cy, cr]) => (
        <g key={cx}>
          <ellipse cx={x + cx * r} cy={y + cy * r} rx={cr * r} ry={cr * r * 0.88} fill="#e3c98d" />
          <ellipse cx={x + (cx + cr * 0.12) * r} cy={y + (cy + cr * 0.13) * r} rx={cr * r * 0.8} ry={cr * r * 0.7} fill="#cfb273" />
        </g>
      ))}
    </>
  )
}

/** From its foot to its top, with rungs every so often on the way. */
function Ladder({ foot, top, rungs, width = 84 }: { foot: [number, number]; top: [number, number]; rungs: number; width?: number }) {
  const [dx, dy] = [top[0] - foot[0], top[1] - foot[1]]
  const steps = Array.from({ length: rungs }, (_, i) => {
    const u = (i + 1) / (rungs + 1)
    return `M${(foot[0] + dx * u).toFixed(0)} ${(foot[1] + dy * u).toFixed(0)}l${width} -6`
  })
  return (
    <path
      fill="none"
      stroke="#ff4a1c"
      strokeWidth={15}
      strokeLinecap="round"
      d={`M${foot}L${top}M${foot[0] + width} ${foot[1] - 6}L${top[0] + width} ${top[1] - 6}${steps.join('')}`}
    />
  )
}

/** "home", with the moon for its o. Anything inside goes over the moon and behind the last two letters. */
function Home({ x, y, size, r, children }: { x: number; y: number; size: number; r: number; children: ReactNode }) {
  const gap = size * 0.03
  const moon = x + measure('h', size) + gap + r
  return (
    <>
      <Word text="h" x={x} y={y} size={size} />
      <Moon x={moon} y={y - r + size * 0.05} r={r} />
      {children}
      <Word text="me" x={moon + r + gap * 2} y={y} size={size} />
    </>
  )
}

/** Burst's second page: what the smoke clears on. */
export function NobodyHome({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Nobody Home"
      bg="#1431c9"
      ink="#fff3d2"
      wide={
        <>
          <Word text="Nobody" x={46} y={376} size={380} only={[0, 1, 2, 3, 4]} />
          <Home x={656} y={776} size={470} r={190}>
            <Ladder foot={[1500, 1220]} top={[960, 120]} rungs={23} />
          </Home>
          <Word text="Nobody" x={46} y={376} size={380} only={[5]} />
          <Small lines={['She moved to the moon', 'for the quiet. Then the', 'neighbours turned up.', '', '4 to 26 April, studio']} x={1484} y={176} />
        </>
      }
      mid={
        <>
          <Word text="Nobody" x={42} y={392} size={410} only={[0, 1, 2, 4, 5]} />
          <Home x={42} y={776} size={490} r={206}>
            <Ladder foot={[1025, 1400]} top={[640, 150]} rungs={26} />
          </Home>
          <Word text="Nobody" x={42} y={392} size={410} only={[3]} />
          <Small lines={['She moved to the moon', 'for the quiet. Then the', 'neighbours turned up.', '', '4 to 26 April, studio']} x={1130} y={150} />
        </>
      }
      tall={
        <>
          <Word text="Nobody" x={40} y={440} size={328} only={[0, 1, 2, 4, 5]} />
          <Home x={40} y={880} size={330} r={150}>
            <Ladder foot={[648, 2200]} top={[400, 230]} rungs={37} width={76} />
          </Home>
          <Word text="Nobody" x={40} y={440} size={328} only={[3]} />
          <Small lines={['She moved to the moon for the', 'quiet. Then the neighbours', 'turned up.', '', '4 to 26 April, studio']} x={44} y={1000} size={28} />
        </>
      }
    />
  )
}
