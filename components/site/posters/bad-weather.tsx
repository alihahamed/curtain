import { Poster, Small, Word } from '@/components/site/poster'

const INK = '#14213d'
const RED = '#e5383b'

/** Blown inside out. The middle of the canopy is at 0,0, with the stick below it. */
function Umbrella({ x, y, k = 1, turn = 0 }: { x: number; y: number; k?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 -10 V196 a34 34 0 0 1 -68 0 v-10" stroke={INK} strokeWidth={17} />
      <path d="M0 0 C-96 -4 -196 -72 -224 -168 Q-176 -140 -134 -186 Q-72 -144 0 -196 Q72 -144 134 -186 Q176 -140 224 -168 C196 -72 96 -4 0 0Z" fill={RED} />
      <path d="M0 0 C-54 -20 -112 -96 -134 -186 Q-72 -144 0 -196Z M0 0 C54 -20 112 -96 134 -186 Q176 -140 224 -168 C196 -72 96 -4 0 0Z" fill="#c02430" />
      {/* The ribs, sticking out past the cloth where it tore loose. */}
      <path d="M0 -196 v-22 M-134 -186 l-7 -20 M134 -186 l7 -20 M-224 -168 l-14 -14 M224 -168 l14 -14" stroke={INK} strokeWidth={9} />
    </g>
  )
}

/** Rain in ranks, every other one set back. */
function Rain({ x, y, k = 1, columns, rows }: { x: number; y: number; k?: number; columns: number; rows: number }) {
  const d = Array.from({ length: columns * rows }, (_, i) => {
    const row = Math.floor(i / columns)
    return `M${(i % columns) * 78 + (row % 2) * 39} ${row * 82}l-20 52`
  }).join('')
  return <path d={d} transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
}

const about = ['A pier, a brass band,', 'and a forecast nobody', 'would listen to.']
const when = '8 to 31 August, main stage'

/** Bands' first page: the weather, a moment before it changes. */
export function BadWeather({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Bad Weather"
      bg="#a9cbe0"
      ink={INK}
      wide={
        <>
          <Word text="Bad" x={46} y={376} size={380} />
          <Rain x={650} y={136} columns={5} rows={3} />
          <Umbrella x={1340} y={272} k={0.74} turn={22} />
          <Word text="weather" x={46} y={752} size={500} />
          <Small lines={[...about, '', '8 to 31 August']} x={1500} y={560} />
        </>
      }
      mid={
        <>
          <Word text="Bad" x={42} y={376} size={380} />
          <Rain x={610} y={146} k={0.92} columns={4} rows={3} />
          <Umbrella x={1140} y={276} k={0.74} turn={22} />
          <Word text="weather" x={42} y={752} size={470} />
          <Small lines={[about.join(' '), when]} x={46} y={806} />
        </>
      }
      tall={
        <>
          <Word text="Bad" x={40} y={400} size={420} />
          <Rain x={76} y={500} k={0.92} columns={5} rows={3} />
          <Umbrella x={676} y={640} k={0.78} turn={20} />
          <Word text="weather" x={40} y={1050} size={290} />
          <Small lines={[about.join(' ').slice(0, 43), about.join(' ').slice(44), when]} x={46} y={1110} size={28} />
        </>
      }
    />
  )
}
