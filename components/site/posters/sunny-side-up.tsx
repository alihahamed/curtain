import type { ReactNode } from 'react'
import { Poster, Small, Word } from '@/components/site/poster'

const PAN = '#ee4d2d'
const WHITE = '#fffdf6'

/**
 * An egg that has been slid onto the word. The body lies along the tops of the
 * letters and what will not stay up there runs down between them.
 */
function Egg({ x, y, k = 1, children }: { x: number; y: number; k?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path
        fill={WHITE}
        d="M70 -196 C190 -262 330 -214 470 -232 C640 -254 760 -206 900 -218 C1030 -228 1130 -176 1150 -96 C1168 -26 1130 26 1094 40 C1086 96 1092 150 1062 152 C1030 154 1040 88 1026 46 C960 60 930 42 884 48 C872 116 890 268 846 272 C800 276 822 130 800 56 C728 70 690 40 628 52 C616 92 624 128 596 130 C568 130 574 88 562 54 C486 66 440 44 372 54 C358 150 380 214 334 218 C290 220 306 130 290 58 C210 66 160 60 104 34 C10 -10 -34 -140 70 -196Z"
      />
      <ellipse cx={226} cy={-88} rx={122} ry={112} fill="#ffb400" />
      <path d="M150 -112 C158 -146 184 -168 214 -172" fill="none" stroke="#fff3d2" strokeWidth={17} strokeLinecap="round" />
      {children}
    </g>
  )
}

const about = ['The morning after', 'the storm. One café,', 'one egg, two orders.']

/** Bands' second page: it cleared up, and somebody made breakfast. */
export function SunnySideUp({ href }: { href: string }) {
  return (
    <Poster
      href={href}
      title="Sunny Side Up"
      bg={PAN}
      ink="#5e1308"
      wide={
        <>
          <Word text="Sunny" x={34} y={764} size={800} />
          <Egg x={420} y={372} k={1.02}>
            <g color={PAN}>
              <Word text="side up" x={420} y={-10} size={236} />
            </g>
          </Egg>
          <Small lines={['The morning after the storm. One café, one egg, two orders.', '5 to 27 September, studio']} x={50} y={824} />
        </>
      }
      mid={
        <>
          <Word text="Sunny" x={28} y={764} size={680} />
          <Egg x={330} y={430} k={0.9}>
            <g color={PAN}>
              <Word text="side up" x={420} y={-10} size={236} />
            </g>
          </Egg>
          <Small lines={[...about]} x={46} y={150} />
        </>
      }
      tall={
        <>
          <Word text="Sunny" x={26} y={850} size={418} />
          <Egg x={150} y={634} k={0.6}>
            <g color={PAN}>
              <Word text="side up" x={420} y={-10} size={236} />
            </g>
          </Egg>
          <Small lines={['The morning after the storm. One café,', 'one egg, two orders. 5 to 27 September.']} x={44} y={1040} size={28} />
        </>
      }
    />
  )
}
