import { Poster, Small, Word } from '@/components/site/poster'

const INK = '#fff3d2'

/** One egg, done properly. The yolk is at 0,0. */
function Egg({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path
        fill="#fffdf6"
        d="M-36 -206 C52 -238 124 -196 154 -146 C186 -96 262 -92 270 -10 C278 70 214 92 176 132 C132 180 84 214 6 200 C-54 190 -84 158 -138 150 C-214 138 -262 82 -240 6 C-226 -44 -190 -56 -170 -104 C-146 -160 -106 -182 -36 -206Z"
      />
      <circle r={98} fill="#ffb400" />
      <path d="M-62 -22 C-56 -48 -36 -64 -12 -68" fill="none" stroke="#fff3d2" strokeWidth={15} strokeLinecap="round" />
    </g>
  )
}

const about = ['The morning after', 'the storm. One café,', 'one egg, two orders.']

/** Bands' second page: it cleared up. */
export function SunnySideUp({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Sunny Side Up"
      bg="#ee4d2d"
      ink={INK}
      wide={
        <>
          <Word text="Sunny" x={46} y={376} size={390} />
          <Egg x={1530} y={298} k={0.84} />
          <Word text="side up" x={46} y={750} size={500} />
          <Small lines={[...about, '', '5 to 27 September, studio']} x={1420} y={630} />
        </>
      }
      mid={
        <>
          <Word text="Sunny" x={42} y={376} size={390} />
          <Egg x={1180} y={266} k={0.68} />
          <Word text="side up" x={42} y={748} size={480} />
          <Small lines={['The morning after the storm.', 'One café, one egg, two orders. 5 to 27 September.']} x={46} y={800} />
        </>
      }
      tall={
        <>
          <Word text="Sunny" x={40} y={380} size={400} />
          <Egg x={450} y={600} k={0.74} />
          <Word text="side up" x={40} y={1040} size={344} />
          <Small lines={['The morning after the storm. One café,', 'one egg, two orders. 5 to 27 September.']} x={46} y={1156} size={28} />
        </>
      }
    />
  )
}
