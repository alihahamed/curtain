import { ALL, Blur, Note, outline, Scene, span, type Frame } from './kit'

/**
 * The same print from two distances: too close, where it is only dots, and
 * across the room, where it is a word. A real halftone. The picture is blurred
 * under a grid of soft dots, and whatever is dark enough of the two together
 * is ink, so a dot swells with the tone beneath it.
 */
function Print({ f, far }: { f: Frame; far?: boolean }) {
  const { id, W, H, tall } = f
  const cell = far ? (tall ? 9 : 10) : tall ? 27 : 33
  const word = far ? 'Far' : 'Near'
  const size = far ? (tall ? 300 : 330) : tall ? 1180 : W * 0.61
  const x = far ? (tall ? 450 - (span(word) * size) / 2 : W - 110 - span(word) * size) : tall ? -470 : (W - span(word) * size) / 2 - W * 0.02
  const y = far ? (tall ? 700 : 660) : tall ? 1010 : 785
  const globe = { x: tall ? 450 : W - 110 - (span(word) * size) / 2, y: tall ? 620 : 560, r: tall ? 560 : 640 }
  return (
    <>
      <defs>
        <radialGradient id={`${id}-dot`}>
          <stop offset="0" stopColor="#000" stopOpacity={far ? 0.62 : 0.53} />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-screen`} width={cell} height={cell} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={cell / 2} cy={cell / 2} r={cell * 0.71} fill={`url(#${id}-dot)`} />
        </pattern>
        <radialGradient id={`${id}-tone`} gradientUnits="userSpaceOnUse" cx={far ? globe.x : 0} cy={far ? globe.y : H} r={far ? globe.r : W * 0.9}>
          <stop offset={far ? 0.2 : 0} stopColor="#000" stopOpacity={far ? 0 : 0.4} />
          <stop offset={far ? 0.62 : 0.5} stopColor="#000" stopOpacity={far ? 0.26 : 0.16} />
          <stop offset="1" stopColor="#000" stopOpacity={far ? 0.02 : 0} />
        </radialGradient>
        <Blur id={`${id}-out`} by={cell * 0.3} />
        <filter id={`${id}-ink`} filterUnits="userSpaceOnUse" x={-300} y={-700} width={W + 600} height={H + 1400} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncA type="linear" slope={cell > 20 ? 14 : 7} intercept={cell > 20 ? -7 : -3.4} />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="linear" slope="0" intercept={far ? 0.13 : 0.86} />
            <feFuncG type="linear" slope="0" intercept={far ? 0.1 : 0.8} />
            <feFuncB type="linear" slope="0" intercept={far ? 0.27 : 0.97} />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${id}-ink)`}>
        <rect {...ALL} fill={`url(#${id}-tone)`} />
        <path d={outline(word, x, y, size)} fill="#000" fillOpacity={far ? 0.8 : 0.5} filter={`url(#${id}-out)`} />
        <rect {...ALL} fill={`url(#${id}-screen)`} />
      </g>
      <Note f={f} x={far ? (tall ? 44 : 47) : W - 47} end={!far} y={tall ? (far ? 1120 : 190) : far ? 140 : 118} lines={far ? ['Now stand over there', 'and look again.'] : ['It is perfectly clear', 'if you step back.']} />
    </>
  )
}

/** Dither's first page. */
export const Near = ({ href }: { href: string }) => <Scene href={href} title="Near" bg="#2a1f52" ink="#dccdf8" art={(f) => <Print f={f} />} />
/** Dither's second page. */
export const Far = ({ href }: { href: string }) => <Scene href={href} title="Far" bg="#d8cfe6" ink="#211a45" art={(f) => <Print f={f} far />} />
