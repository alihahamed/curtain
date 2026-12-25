import { ALL, Blur, fit, Grain, Note, outline, Scene, span, type Frame } from './kit'

/**
 * The last letter comes to a point, and there is a balloon a hair's breadth
 * above it. Burst does the rest, and the second page is what is left.
 */
function Pin({ f, after }: { f: Frame; after?: boolean }) {
  const { id, W, tall } = f
  const text = after ? 'Oh well' : 'Careful'
  const size = fit(W - 80, text)
  const y = tall ? 1010 : 775
  const k = size / 1000
  // The stem of the last l, and how far above it the point is.
  const stem = { l: 40 + (span(text) - 0.172 + 0.049) * size, r: 40 + (span(text) - 0.172 + 0.123) * size }
  const top = y - 675 * k
  const tip = { x: (stem.l + stem.r) / 2, y: top - (tall ? 110 : 95) }
  const pin = `M${stem.l} ${top + 2}C${stem.l + 5 * k} ${top - 40} ${tip.x - 4} ${tip.y + 40} ${tip.x} ${tip.y}C${tip.x + 4} ${tip.y + 40} ${stem.r - 5 * k} ${top - 40} ${stem.r} ${top + 2}Z`
  const rx = tall ? 330 : 300
  const ry = tall ? 385 : 345
  const b = { x: tip.x - rx * 0.72, y: tip.y - 16 - ry * 0.694 }
  const foot = b.y + ry
  const skin = `M${b.x} ${b.y - ry}C${b.x + rx * 0.56} ${b.y - ry} ${b.x + rx} ${b.y - ry * 0.56} ${b.x + rx} ${b.y}C${b.x + rx} ${b.y + ry * 0.54} ${b.x + rx * 0.42} ${b.y + ry * 0.98} ${b.x} ${foot}C${b.x - rx * 0.42} ${b.y + ry * 0.98} ${b.x - rx} ${b.y + ry * 0.54} ${b.x - rx} ${b.y}C${b.x - rx} ${b.y - ry * 0.56} ${b.x - rx * 0.56} ${b.y - ry} ${b.x} ${b.y - ry}Z`
  const string = `M${b.x} ${foot + 26}c-30 90 40 130 14 230s-60 110 -20 210s30 130 0 240`
  return (
    <>
      <defs>
        <radialGradient id={`${id}-room`} gradientUnits="userSpaceOnUse" cx={after ? W * 0.3 : b.x} cy={after ? 0 : b.y} r={W * 0.75}>
          <stop offset="0" stopColor={after ? '#fff' : '#a8402f'} stopOpacity={after ? 0.5 : 0.5} />
          <stop offset="1" stopColor={after ? '#8f8070' : '#a8402f'} stopOpacity={after ? 0.25 : 0} />
        </radialGradient>
        <radialGradient id={`${id}-skin`} cx="0.36" cy="0.3" r="0.82">
          <stop offset="0" stopColor="#ff9a7d" />
          <stop offset="0.3" stopColor="#e4573d" />
          <stop offset="0.68" stopColor="#b02d20" />
          <stop offset="1" stopColor="#5a120f" />
        </radialGradient>
        <radialGradient id={`${id}-rim`} cx="0.5" cy="0.46" r="0.53">
          <stop offset="0.84" stopColor="#ff8f6c" stopOpacity="0" />
          <stop offset="1" stopColor="#ffb193" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id={`${id}-steel`} gradientUnits="userSpaceOnUse" x1="0" y1={tip.y} x2="0" y2={y}>
          <stop offset="0" stopColor={after ? '#8d7f73' : '#fff'} />
          <stop offset="0.3" stopColor="currentColor" />
        </linearGradient>
        <Blur id={`${id}-soft`} by={16} />
        <Blur id={`${id}-haze`} by={5} />
      </defs>
      <rect {...ALL} fill={`url(#${id}-room)`} />
      {!after && (
        <>
          <path d={string} fill="none" stroke="#f0d9c6" strokeWidth={2.4} opacity={0.75} />
          <path d={`M${b.x - 9} ${foot - 4}L${b.x - 17} ${foot + 27}Q${b.x} ${foot + 18} ${b.x + 17} ${foot + 27}L${b.x + 9} ${foot - 4}Z`} fill="#8d2219" />
          <path d={skin} fill={`url(#${id}-skin)`} />
          <path d={skin} fill={`url(#${id}-rim)`} />
          {/* A window in it, and the light coming round the far side. */}
          <path d={`M${b.x - rx * 0.62} ${b.y - ry * 0.1}C${b.x - rx * 0.64} ${b.y - ry * 0.44} ${b.x - rx * 0.44} ${b.y - ry * 0.66} ${b.x - rx * 0.2} ${b.y - ry * 0.74}C${b.x - rx * 0.36} ${b.y - ry * 0.5} ${b.x - rx * 0.46} ${b.y - ry * 0.34} ${b.x - rx * 0.46} ${b.y - ry * 0.06}Z`} fill="#fff" opacity={0.62} filter={`url(#${id}-haze)`} />
          <ellipse cx={b.x + rx * 0.4} cy={b.y + ry * 0.5} rx={rx * 0.3} ry={ry * 0.12} transform={`rotate(-42 ${b.x + rx * 0.4} ${b.y + ry * 0.5})`} fill="#ffb08e" opacity={0.4} filter={`url(#${id}-soft)`} />
        </>
      )}
      {after && (
        <g fill="none" strokeLinecap="round">
          {/* The string, come down over the word, and the scrap still on the point. */}
          <path d={`M${tip.x + 16} ${tip.y + 188}C${tip.x + 60} ${tip.y + 260} ${tip.x + 40} ${top + 180} ${tip.x - 60 * k} ${top + 90}S${tip.x - 420 * k} ${y - 560 * k} ${tip.x - 560 * k} ${y - 380 * k}S${tip.x - 900 * k} ${y - 700 * k} ${tip.x - 1130 * k} ${y - 470 * k}S${tip.x - 1290 * k} ${y - 60 * k} ${tip.x - 1500 * k} ${y - 250 * k}`} stroke="#6b5648" strokeWidth={2.6} />
        </g>
      )}
      <path d={outline(text.slice(0, -1), 40, y, size)} fill="currentColor" />
      <path d={outline('l', 40 + span(text.slice(0, -1)) * size, y, size) + pin} fill={`url(#${id}-steel)`} />
      {after && (
        <g transform={`translate(${tip.x} ${tip.y})`}>
          <path d="M-3 12C10 6 22 14 30 30C40 52 34 76 40 100C44 122 54 134 50 158C40 150 34 138 28 142C24 158 26 176 16 190C10 170 12 150 4 138C-4 146 -4 160 -14 166C-16 146 -8 126 -14 106C-20 82 -34 66 -30 42C-27 24 -14 16 -3 12Z" fill={`url(#${id}-skin)`} />
          <path d="M-10 34C-14 60 2 84 0 112M14 30C24 56 18 92 26 124" fill="none" stroke="#ffb69d" strokeWidth={3} opacity={0.5} strokeLinecap="round" />
        </g>
      )}
      <Note f={f} x={tall ? 44 : 47} y={tall ? 1120 : 140} lines={after ? ['It was only', 'a matter of time.'] : ['A party for one,', 'and a very low ceiling.']} />
      <Grain id={id} />
    </>
  )
}

/** Burst's first page. */
export const Careful = ({ href }: { href: string }) => <Scene href={href} title="Careful" bg="#1d1210" ink="#f1e2d3" art={(f) => <Pin f={f} />} />
/** Burst's second page. */
export const OhWell = ({ href }: { href: string }) => <Scene href={href} title="Oh well" bg="#d6cabb" ink="#2b1a15" art={(f) => <Pin f={f} after />} />
