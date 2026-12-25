import { ALL, Blur, fit, Grain, Note, outline, Scene, type Frame } from './kit'

/** The water comes up over the title between one page and the next. */
function Water({ f, high }: { f: Frame; high?: boolean }) {
  const { id, W, H, tall } = f
  const lines = tall ? [high ? 'High' : 'Low', 'tide'] : [high ? 'High tide' : 'Low tide']
  const size = tall ? fit(800, 'High', 'Low') : fit(W - 90, 'High tide', 'Low tide')
  const base = tall ? [580, 1000] : [W > 1500 ? 610 : 600]
  const level = high ? base[0] - size * (tall ? 0.46 : 0.45) : base[base.length - 1] + 3
  const x = 45
  const wave = (px: number) => 5 * Math.sin(px / 88) + 3 * Math.sin(px / 37 + 1)
  const surface = Array.from({ length: 91 }, (_, i) => {
    const px = -300 + (i * (W + 600)) / 90
    return `${px.toFixed(0)} ${(level + wave(px)).toFixed(1)}`
  }).join('L')
  const water = `M${surface}L2700 ${level}V2300H-900V${level}Z`
  /** Things under water are bigger than they were, and will not keep still. */
  const under = (a: number, b: number): [number, number] => {
    const d = Math.max(0, b - level)
    const s = Math.min(1, d / 60)
    return [a + s * (5.5 * Math.sin(b / 21 + a / 190) + 1.8 * Math.sin(b / 8)), level + d * 1.05 + s * 3 * Math.sin(a / 24)]
  }
  const mirror = (a: number, b: number): [number, number] => {
    const d = Math.max(0, level - b)
    return [a + Math.min(1, d / 40) * (3 + d * 0.05) * Math.sin(d / 7 + a / 300), level + d * 0.72]
  }
  const all = lines.map((l, i) => ({ l, y: base[i] }))
  return (
    <>
      <defs>
        <clipPath id={`${id}-water`}>
          <path d={water} />
        </clipPath>
        <clipPath id={`${id}-air`}>
          <path d={`M${surface}L2700 ${level}V-900H-900V${level}Z`} />
        </clipPath>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={level}>
          {high ? (
            <>
              <stop offset="0" stopColor="#c9d8d6" />
              <stop offset="1" stopColor="#edf0e6" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#dcc4b8" />
              <stop offset="0.65" stopColor="#efd9c4" />
              <stop offset="1" stopColor="#fbe9cf" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`${id}-sea`} gradientUnits="userSpaceOnUse" x1="0" y1={level} x2="0" y2={H}>
          <stop offset="0" stopColor={high ? '#5d9a9c' : '#c9a899'} />
          <stop offset={high ? 0.35 : 0.5} stopColor={high ? '#2f6f78' : '#7d8a94'} />
          <stop offset="1" stopColor={high ? '#0e353f' : '#4a5d6e'} />
        </linearGradient>
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1="0" y1={level} x2="0" y2={level + size * 0.5}>
          <stop offset="0" stopColor="#1f2a31" stopOpacity="0.62" />
          <stop offset="1" stopColor="#1f2a31" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-sunk`} gradientUnits="userSpaceOnUse" x1="0" y1={level} x2="0" y2={base[base.length - 1] + 60}>
          <stop offset="0" stopColor="#d6ebe4" />
          <stop offset="1" stopColor="#7db3b0" />
        </linearGradient>
        <Blur id={`${id}-shaft`} by={22} />
        <Blur id={`${id}-near`} by={1.6} />
      </defs>
      <rect {...ALL} fill={`url(#${id}-sky)`} />
      {!high && <circle cx={W * (tall ? 0.7 : 0.62)} cy={level - (tall ? 60 : 40)} r={tall ? 170 : 190} fill="#fff6e3" opacity={0.75} />}
      <g clipPath={`url(#${id}-air)`} fill={high ? '#1d3a40' : '#1f2a31'}>
        {all.map(({ l, y }) => (
          <path key={l} d={outline(l, x, y, size)} />
        ))}
      </g>
      <path d={water} fill={`url(#${id}-sea)`} />
      <g clipPath={`url(#${id}-water)`}>
        {high ? (
          <>
            <g fill="#dff5ec" filter={`url(#${id}-shaft)`} opacity={0.2}>
              {[0.1, 0.27, 0.46, 0.71, 0.88].map((a, i) => (
                <path key={a} d={`M${W * a} ${level - 40}h${60 + i * 14}l${-190 - i * 20} ${H}h${-150}Z`} />
              ))}
            </g>
            <g fill={`url(#${id}-sunk)`}>
              {all.map(({ l, y }) => (
                <path key={l} d={outline(l, x, y, size, under)} />
              ))}
            </g>
          </>
        ) : (
          <>
            <path d={`M${W * (tall ? 0.7 : 0.62) - 190} ${level}h380l60 ${H - level + 200}h-500Z`} fill="#fff1d6" opacity={0.3} filter={`url(#${id}-shaft)`} />
            <g fill={`url(#${id}-fade)`} filter={`url(#${id}-near)`}>
              {all.slice(-1).map(({ l, y }) => (
                <path key={l} d={outline(l, x, y, size, mirror)} />
              ))}
            </g>
          </>
        )}
        {/* Ripples, closer together the further off they are. */}
        <g stroke={high ? '#e4f5ee' : '#ffeccf'} strokeLinecap="round">
          {Array.from({ length: high ? 9 : 26 }, (_, i) => {
            const d = high ? 8 + i * 5 : 10 + 6 * i + i * i * 0.35
            const px = ((i * 733) % (W + 200)) - 60
            const len = 70 + ((i * 97) % 190)
            return <path key={i} d={`M${px} ${(level + d).toFixed(1)}h${len}`} strokeWidth={1.5 + i * 0.08} opacity={high ? 0.3 : 0.42} />
          })}
        </g>
      </g>
      <path d={`M${surface}`} fill="none" stroke={high ? '#f4fbf4' : '#fff3dc'} strokeWidth={3} opacity={0.85} />
      <Note f={f} x={tall ? 44 : 47} y={tall ? 150 : 140} lines={high ? ['He is not', 'coming back for it.'] : ['A man loses his keys', 'on a very long beach.']} />
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Riser's first page. */
export const LowTide = ({ href }: { href: string }) => <Scene href={href} title="Low tide" bg="#dcc4b8" ink="#1f2a31" art={(f) => <Water f={f} />} />
/** Riser's second page. */
export const HighTide = ({ href }: { href: string }) => <Scene href={href} title="High tide" bg="#c9d8d6" ink="#1d3a40" art={(f) => <Water f={f} high />} />
