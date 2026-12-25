import { ALL, Blur, fit, Grain, outline, Scene, span, type Frame } from './kit'

const WINE = '#6d2029'
/** Where cloth hangs in folds: 1 on the crest nearest you, -1 in the crease. No two folds the same width. */
const fold = (x: number) => Math.sin(x / 27 + 1.5 * Math.sin(x / 171) + 0.8 * Math.sin(x / 67))

/** The house curtain, closed, with the title printed on it. The letters hang in the folds. */
function Closed({ f }: { f: Frame }) {
  const { id, W, H, tall } = f
  const size = tall ? fit(W - 90, 'Shh') : W > 1500 ? 900 : 780
  const y = tall ? 760 : W > 1500 ? 728 : 716
  const hang = (x: number, v: number): [number, number] => [x + 10 * Math.cos(x / 27 + 1.5 * Math.sin(x / 171) + 0.8 * Math.sin(x / 67)), v + 9 * fold(x) + 6 * Math.sin(x / 230)]
  const hem = tall ? 1130 : 812
  const edge = Array.from({ length: 141 }, (_, i) => {
    const x = -200 + (i * (W + 400)) / 140
    return `${x.toFixed(0)} ${(hem + 13 * fold(x)).toFixed(1)}`
  }).join('L')
  const stops = Array.from({ length: 151 }, (_, i) => fold(-300 + (i * (W + 600)) / 150))
  const cloth = `M-900 -900H${W + 900}V${hem}L${edge.split('L').reverse().join('L')}L-900 ${hem}Z`
  return (
    <>
      <defs>
        <linearGradient id={`${id}-folds`} gradientUnits="userSpaceOnUse" x1={-300} y1="0" x2={W + 300} y2="0">
          {stops.map((s, i) => (
            <stop key={i} offset={(i / 150).toFixed(4)} stopColor={s > 0 ? '#ffc9b4' : '#12020a'} stopOpacity={(s > 0 ? s * s * 0.34 : -s * 0.66).toFixed(3)} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}-drop`} x1="0" y1="0" x2="0" y2={hem} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0f0208" stopOpacity="0.72" />
          <stop offset="0.45" stopColor="#0f0208" stopOpacity="0" />
          <stop offset="0.86" stopColor="#0f0208" stopOpacity="0.05" />
          <stop offset="1" stopColor="#ffb98a" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} gradientUnits="userSpaceOnUse" x1="0" y1={hem} x2="0" y2={H}>
          <stop offset="0" stopColor="#ffdba8" />
          <stop offset="0.35" stopColor="#c27a48" />
          <stop offset="1" stopColor="#2a0f10" />
        </linearGradient>
        <Blur id={`${id}-soft`} by={9} />
      </defs>
      <rect x={-900} y={hem - 40} width={3600} height={1600} fill={`url(#${id}-floor)`} />
      <path d={cloth} transform="translate(0 12)" fill="#1a0508" opacity={0.6} filter={`url(#${id}-soft)`} />
      <path d={cloth} fill={WINE} />
      <g fill="#f3dfc9">
        <path d={outline('Shh', (W - span('Shh') * size) / 2, y, size, hang)} />
      </g>
      <path d={cloth} fill={`url(#${id}-folds)`} />
      <path d={cloth} fill={`url(#${id}-drop)`} />
      <Grain id={id} amount={0.34} />
    </>
  )
}

/** The same curtain, held back, and the title standing on the stage behind it. */
function Held({ f }: { f: Frame }) {
  const { id, W, H, tall } = f
  const size = fit(W * (tall ? 0.74 : 0.7), 'Hello')
  const floor = tall ? 830 : 690
  const x = (W - span('Hello') * size) / 2
  // One side; the other is its reflection. `t` runs from the wing to the free edge.
  const tie = tall ? 700 : 560
  const side = (t: number) => {
    const top = W * (tall ? 0.4 : 0.27) * t
    const waist = 10 + W * (tall ? 0.09 : 0.075) * t
    const foot = W * (tall ? 0.17 : 0.13) * t
    return { line: `C${top} ${tie * 0.42} ${waist + W * 0.1 * t} ${tie * 0.86} ${waist} ${tie}C${waist + 4} ${tie + 90} ${foot} ${tie + 120} ${foot} ${H + 300}`, top }
  }
  const free = side(1)
  const shape = `M-900 -700H${free.top}V0${free.line}H-900Z`
  const Side = (
    <>
      <path d={shape} transform="translate(22 6)" fill="#3b1512" opacity={0.42} filter={`url(#${id}-soft)`} />
      <path d={shape} fill={WINE} />
      <g clipPath={`url(#${id}-side)`} fill="none">
        {Array.from({ length: 9 }, (_, i) => {
          const s = side((i + 0.35) / 9)
          const c = side((i + 0.85) / 9)
          return (
            <g key={i} filter={`url(#${id}-crease)`}>
              <path d={`M${s.top} -700V0${s.line}`} stroke="#1b040a" strokeWidth={tall ? 15 : 22} opacity={0.72} />
              <path d={`M${c.top} -700V0${c.line}`} stroke="#d9705f" strokeWidth={tall ? 7 : 10} opacity={0.62} />
            </g>
          )
        })}
        <rect x={-900} y={-700} width={W + 900} height={1060} fill={`url(#${id}-top)`} />
      </g>
      <path d={`M-20 ${tie - 16}Q${W * (tall ? 0.06 : 0.05)} ${tie + 16} ${10 + W * (tall ? 0.09 : 0.075) + 7} ${tie - 6}l-2 26Q${W * (tall ? 0.06 : 0.05)} ${tie + 44} -20 ${tie + 12}Z`} fill="#d9a767" />
    </>
  )
  return (
    <>
      <defs>
        <clipPath id={`${id}-side`}>
          <path d={shape} />
        </clipPath>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.5" stopColor="#14030a" stopOpacity="0.66" />
          <stop offset="1" stopColor="#14030a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-lamp`} gradientUnits="userSpaceOnUse" cx={W / 2} cy={floor * 0.52} r={W * 0.52}>
          <stop offset="0" stopColor="#fff6e2" />
          <stop offset="0.55" stopColor="#f3dbb6" />
          <stop offset="1" stopColor="#c99a6c" />
        </radialGradient>
        <linearGradient id={`${id}-boards`} gradientUnits="userSpaceOnUse" x1="0" y1={floor} x2="0" y2={H + 100}>
          <stop offset="0" stopColor="#b98455" />
          <stop offset="1" stopColor="#6d4129" />
        </linearGradient>
        <radialGradient id={`${id}-pool`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform={`translate(${W / 2} ${floor + 70}) scale(${W * 0.42} 120)`}>
          <stop offset="0" stopColor="#ffeccb" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffeccb" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cast`} gradientUnits="userSpaceOnUse" x1="0" y1={floor} x2="0" y2={floor + size * 0.36}>
          <stop offset="0" stopColor="#3a1a10" stopOpacity="0.72" />
          <stop offset="1" stopColor="#3a1a10" stopOpacity="0" />
        </linearGradient>
        <Blur id={`${id}-soft`} by={18} />
        <Blur id={`${id}-crease`} by={tall ? 4 : 6} />
        <Blur id={`${id}-near`} by={3} />
      </defs>
      <rect {...ALL} fill={`url(#${id}-lamp)`} />
      <rect x={-900} y={floor} width={3600} height={1500} fill={`url(#${id}-boards)`} />
      <rect x={-900} y={floor} width={3600} height={400} fill={`url(#${id}-pool)`} />
      {/* The letters stand on the boards, so their shadows lie along them. */}
      <path d={outline('Hello', x, floor, size, (a, b) => [a + (a - W / 2) * 0.22 * ((floor - b) / size), floor + (floor - b) * 0.42])} fill={`url(#${id}-cast)`} filter={`url(#${id}-near)`} />
      <path d={outline('Hello', x, floor, size)} fill="#421318" />
      {Side}
      <g transform={`translate(${W} 0) scale(-1 1)`}>{Side}</g>
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Bands' first page. */
export const Shh = ({ href }: { href: string }) => <Scene href={href} title="Shh" bg="#3a0f16" ink="#f3dfc9" art={(f) => <Closed f={f} />} />
/** Bands' second page. */
export const Hello = ({ href }: { href: string }) => <Scene href={href} title="Hello" bg="#c99a6c" ink="#f7e6cf" art={(f) => <Held f={f} />} />
