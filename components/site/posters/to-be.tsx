import { ALL, Blur, fit, Grain, Note, outline, Scene, type Frame } from './kit'

/** One tube, lit from above, as a stack of strokes that get narrower and lighter. */
function Tube({ d, id, w }: { d: string; id: string; w: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="#7a2110" strokeWidth={w} />
      <g filter={`url(#${id}-round)`}>
        <path d={d} stroke="#c8401f" strokeWidth={w * 0.74} transform={`translate(${-w * 0.03} ${-w * 0.06})`} />
        <path d={d} stroke="#f06a3d" strokeWidth={w * 0.4} transform={`translate(${-w * 0.07} ${-w * 0.13})`} />
      </g>
      <path d={d} stroke="#ffd9bf" strokeWidth={w * 0.07} opacity={0.85} transform={`translate(${-w * 0.12} ${-w * 0.24})`} filter={`url(#${id}-shine)`} />
    </g>
  )
}

/**
 * Two halves of one picture. The tube leaves the first page at the right and
 * comes in on the second at the same height, so when Spaces slides them across
 * side by side it runs through the gap.
 */
function Half({ f, second }: { f: Frame; second?: boolean }) {
  const { id, W, H, tall } = f
  const lines = tall ? (second ? ['conti', 'nued'] : ['To', 'be']) : [second ? 'continued' : 'To be']
  const size = tall ? (second ? 388 : 707) : fit(W - 90, ...lines)
  // Drawn for the widest box and scaled with the letters, so it threads them the same way in the others.
  const s = tall ? 1 : size / fit(1710, ...lines)
  const join = tall ? 170 : 755 - 485 * (fit(W - 90, 'To be') / fit(1710, 'To be'))
  const base = tall ? (second ? [620, 960] : [600, 1100]) : [second ? join + 420 * s : 755]
  const w = tall ? 82 : 100 * (W / 1800) + 4
  const px = (n: number) => (45 + (n - 45) * s).toFixed(1)
  const py = (n: number) => (tall ? n : base[0] + (n - (second ? 690 : 755)) * s).toFixed(1)
  const run = (...n: number[]) => n.map((v, i) => (i % 2 ? py(v) : px(v))).join(' ')
  const tube = tall
    ? second
      ? `M${run(-300, 170)}C${run(100, 170, 352, 230, 352, 520, 352, 720, 545, 640, 545, 860, 545, 1040, 660, 1080, 770, 1080)}`
      : `M${run(250, 1700)}C${run(250, 1150, 250, 1040, 250, 918, 250, 740, 470, 800, 540, 660, 600, 540, 591, 500, 591, 418, 591, 240, 700, 170, 1200, 170)}`
    : second
      ? `M${run(-300, 270)}C${run(100, 270, 371, 300, 371, 584, 371, 880, 660, 900, 750, 690, 810, 550, 830, 330, 980, 330, 1130, 330, 1222, 420, 1222, 560, 1222, 780, 1330, 850, 1450, 850)}L${run(1660, 850)}`
      : `M${run(540, 1300)}C${run(540, 900, 627, 780, 627, 560, 627, 330, 740, 190, 870, 290, 1010, 400, 950, 640, 1130, 600, 1290, 560, 1310, 420, 1410, 340, 1500, 265, 1640, 270, 2200, 270)}`
  // Where it comes round in front of a letter: left, top, right, foot.
  const over = tall ? (second ? [[230, 280, 470, 520], [440, 690, 660, 840]] : [[90, 690, 420, 918], [420, 60, 1000, 418]]) : second ? [[240, 300, 500, 584], [690, 380, 890, 760]] : [[470, 200, 800, 560], [1215, 380, 1500, 640]]
  return (
    <>
      <defs>
        <Blur id={`${id}-round`} by={w * 0.11} />
        <Blur id={`${id}-shine`} by={w * 0.028} />
        <Blur id={`${id}-cast`} by={w * 0.24} />
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={second ? '#45505c' : '#e6e0d4'} />
          <stop offset="1" stopColor={second ? '#232a33' : '#bdb5a6'} />
        </linearGradient>
        <clipPath id={`${id}-over`}>
          <path d={over.map(([l, t, r, b]) => `M${run(l, t)}L${run(r, t)}L${run(r, b)}L${run(l, b)}Z`).join('')} />
        </clipPath>
        <clipPath id={`${id}-word`}>
          <path d={lines.map((l, i) => outline(l, 45, base[i], size)).join('')} />
        </clipPath>
      </defs>
      <rect {...ALL} x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#${id}-wall)`} />
      <path d={tube} fill="none" stroke="#120c0a" strokeWidth={w} strokeLinecap="round" opacity={0.42} transform={`translate(${w * 0.3} ${w * 0.62})`} filter={`url(#${id}-cast)`} />
      <Tube d={tube} id={id} w={w} />
      <path d={lines.map((l, i) => outline(l, 45, base[i], size)).join('')} fill={second ? '#efe6d8' : '#25221e'} />
      <g clipPath={`url(#${id}-over)`}>
        <g clipPath={`url(#${id}-word)`}>
          <path d={tube} fill="none" stroke="#000" strokeWidth={w} opacity={0.45} transform={`translate(${w * 0.12} ${w * 0.26})`} filter={`url(#${id}-cast)`} />
        </g>
        <Tube d={tube} id={id} w={w} />
      </g>
      <Note f={f} x={tall ? (second ? 44 : W - 44) : second ? W - 47 : 47} end={tall !== Boolean(second)} y={tall ? 1185 : second ? 118 : 140} lines={second ? ['Part two of two.', 'It did not end well.'] : ['Part one of two,', 'and it does not end well.']} />
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Spaces' first page. */
export const ToBe = ({ href }: { href: string }) => <Scene href={href} title="To be" bg="#d6cfc1" ink="#25221e" art={(f) => <Half f={f} />} />
/** Spaces' second page. */
export const Continued = ({ href }: { href: string }) => <Scene href={href} title="continued" bg="#333c46" ink="#efe6d8" art={(f) => <Half f={f} second />} />
