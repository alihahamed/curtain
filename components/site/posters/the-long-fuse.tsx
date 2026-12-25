import { Poster, Small, Word } from '@/components/site/poster'

const INK = '#5a0f1e'

/** A star with points of uneven length. `reach` is each point's length, so it is the same star every time. */
function spike(cx: number, cy: number, r: number, inner: number, reach: number[], turn = 0) {
  return (
    reach
      .flatMap((len, i) => {
        const a = turn + (i * 2 * Math.PI) / reach.length
        const b = a + Math.PI / reach.length
        return [
          [cx + r * len * Math.cos(a), cy + r * len * Math.sin(a)],
          [cx + inner * Math.cos(b), cy + inner * Math.sin(b)],
        ]
      })
      .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`)
      .join('') + 'Z'
  )
}

function Spark({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <path fill="#ff4a1c" d={spike(x, y, r, r * 0.45, [1.05, 0.86, 1.18, 0.8, 1.1, 0.92, 1.22, 0.84, 1, 1.24, 0.82, 1.12, 0.9])} />
      <path fill="#ffb400" d={spike(x, y, r * 0.66, r * 0.31, [1, 1.16, 0.88, 1.08, 0.9, 1.2, 0.86, 1.1, 0.94, 1.14, 0.9], 0.2)} />
      <path fill="#fff6dc" d={spike(x, y, r * 0.35, r * 0.17, [1, 1.12, 0.9, 1.1, 0.92, 1.08, 0.95, 1.14, 0.9])} />
    </>
  )
}

/** One line, drawn three times: the edge, the rope, and the twist in it. */
function Rope({ d }: { d: string }) {
  return (
    <g fill="none">
      <path d={d} stroke={INK} strokeWidth={38} />
      <path d={d} stroke="#ffd9a0" strokeWidth={27} />
      <path d={d} stroke="#c9793a" strokeWidth={27} strokeDasharray="6 16" />
    </g>
  )
}

const about = ['One room, eleven guests and', 'forty metres of string.', 'A comedy, until it isn’t.']
const when = '12 to 30 March, main stage'

/** Burst's first page: a fuse in and out of the letters, already lit. */
export function TheLongFuse({ href }: { href: string }) {
  const wide =
    'M-900 330 C -500 560 -260 560 -60 430 C 50 330 140 290 200 395 S 310 575 415 495 S 530 205 650 290 S 700 640 880 640 S 1080 520 1210 520 S 1340 710 1450 620 S 1450 420 1560 300'
  const mid = 'M-900 330 C -500 560 -260 560 -60 430 C 60 330 150 300 215 410 S 330 590 440 510 S 560 215 690 300 S 740 600 890 610 S 1010 400 1090 385 S 1190 500 1256 430'
  const tall = 'M-700 700 C -400 420 -160 380 20 470 S 210 700 330 640 S 420 330 560 330 S 640 640 700 760 S 560 940 640 1000 S 800 980 770 860'
  return (
    <Poster
      href={href}
      title="The Long Fuse"
      bg="#f6bccb"
      ink={INK}
      wide={
        <>
          <Word text="The long" x={46} y={376} size={380} only={[0, 2, 5, 7]} />
          <Word text="fuse" x={1092} y={776} size={450} only={[1, 2]} />
          <Rope d={wide} />
          <Word text="The long" x={46} y={376} size={380} only={[1, 4, 6]} />
          <Word text="fuse" x={1092} y={776} size={450} only={[0, 3]} />
          <Spark x={1560} y={292} r={172} />
          <Small lines={[...about, '', when]} x={50} y={664} />
        </>
      }
      mid={
        <>
          <Word text="The long" x={42} y={392} size={410} only={[0, 2, 5, 7]} />
          <Word text="fuse" x={42} y={776} size={490} only={[1, 3]} />
          <Rope d={mid} />
          <Word text="The long" x={42} y={392} size={410} only={[1, 4, 6]} />
          <Word text="fuse" x={42} y={776} size={490} only={[0, 2]} />
          <Spark x={1256} y={430} r={165} />
          <Small lines={[...about, '', when]} x={1070} y={672} />
        </>
      }
      tall={
        <>
          <Word text="The" x={46} y={440} size={430} only={[0, 2]} />
          <Word text="long" x={46} y={770} size={430} only={[1, 3]} />
          <Word text="fuse" x={46} y={1090} size={430} only={[0, 1]} />
          <Rope d={tall} />
          <Word text="The" x={46} y={440} size={430} only={[1]} />
          <Word text="long" x={46} y={770} size={430} only={[0, 2]} />
          <Word text="fuse" x={46} y={1090} size={430} only={[2, 3]} />
          <Spark x={770} y={850} r={130} />
          <Small lines={[about.slice(0, 2).join(' '), about[2] + ' ' + when + '.']} x={50} y={1160} size={26} />
        </>
      }
    />
  )
}
