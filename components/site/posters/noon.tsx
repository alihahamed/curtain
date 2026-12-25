import { ALL, Blur, fit, Grain, Note, outline, Scene, span, type Frame } from './kit'

/** One sky at two hours. A letter changes; the last three never move, and the middle one is the sun, then the moon. */
function Sky({ f, moon }: { f: Frame; moon?: boolean }) {
  const { id, W, tall } = f
  const lines = tall ? [moon ? 'Mo' : 'No', 'on'] : [moon ? 'Moon' : 'Noon']
  const size = tall ? fit(820, 'Mo') : fit(W - 80, 'Moon')
  const y = tall ? 990 : 0.42 * W + (W < 1500 ? 90 : 14)
  const x = tall ? 40 : 40 + (span('Moon') - span(lines[0])) * size
  const ball = { x: (tall ? 40 : x + span(lines[0].slice(0, 2)) * size) + 0.2775 * size, y: y - 0.257 * size, r: 0.283 * size }
  const last = ball.x + 0.2775 * size
  const letters = tall ? outline(lines[0], 40, y - 0.72 * size, size) + outline('n', last, y, size) : outline(lines[0].slice(0, 2), x, y, size) + outline('n', last, y, size)
  const at = { gradientUnits: 'userSpaceOnUse' as const, cx: ball.x, cy: ball.y }
  return (
    <>
      <defs>
        <Blur id={`${id}-under`} by={ball.r * 0.08} />
        <radialGradient id={`${id}-air`} {...at} r={ball.r * 3.7}>
          <stop offset="0.2" stopColor={moon ? '#dbe4f2' : '#ffc67c'} stopOpacity={moon ? 0.4 : 0.62} />
          <stop offset="0.5" stopColor={moon ? '#dbe4f2' : '#ffd296'} stopOpacity={moon ? 0.13 : 0.24} />
          <stop offset="1" stopColor={moon ? '#dbe4f2' : '#ffe0b4'} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-lit`} {...at} r={ball.r * 5.4}>
          {moon ? (
            <>
              <stop offset="0.19" stopColor="#fff" />
              <stop offset="0.5" stopColor="#c9d1dd" />
              <stop offset="1" stopColor="#929eb0" />
            </>
          ) : (
            <>
              <stop offset="0.19" stopColor="#c8692a" />
              <stop offset="0.33" stopColor="#5a3823" />
              <stop offset="0.55" stopColor="#23201d" />
            </>
          )}
        </radialGradient>
        <radialGradient id={`${id}-ball`} cx={moon ? 0.28 : 0.4} cy={moon ? 0.28 : 0.32} r={moon ? 0.88 : 0.78}>
          {moon ? (
            <>
              <stop offset="0" stopColor="#fffef9" />
              <stop offset="0.45" stopColor="#dde1e6" />
              <stop offset="0.8" stopColor="#8793a6" />
              <stop offset="1" stopColor="#57637a" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#fff6de" />
              <stop offset="0.42" stopColor="#ffd08a" />
              <stop offset="0.85" stopColor="#f79f50" />
              <stop offset="1" stopColor="#ef8a3c" />
            </>
          )}
        </radialGradient>
        <filter id={`${id}-seas`} x="0" y="0" width="1" height="1">
          <feTurbulence type="fractalNoise" baseFrequency={2.4 / size} numOctaves={5} seed={4} />
          <feColorMatrix values="0 0 0 0 .3 0 0 0 0 .35 0 0 0 0 .45 3.2 0 0 0 -1.45" />
        </filter>
        <clipPath id={`${id}-round`}>
          <circle cx={ball.x} cy={ball.y} r={ball.r} />
        </clipPath>
      </defs>
      <rect {...ALL} fill={`url(#${id}-air)`} />
      <ellipse cx={ball.x + (moon ? ball.r * 0.14 : 0)} cy={ball.y + ball.r * 1.06} rx={ball.r * 0.7} ry={ball.r * 0.07} fill={moon ? '#2c3648' : '#9a5720'} opacity={0.5} filter={`url(#${id}-under)`} />
      <path d={letters} fill={`url(#${id}-lit)`} />
      <circle cx={ball.x} cy={ball.y} r={ball.r} fill={`url(#${id}-ball)`} />
      {moon && (
        <g clipPath={`url(#${id}-round)`}>
          <rect x={ball.x - ball.r} y={ball.y - ball.r} width={ball.r * 2} height={ball.r * 2} filter={`url(#${id}-seas)`} opacity={0.36} />
        </g>
      )}
      <Note f={f} x={tall ? 44 : 47} y={tall ? 1130 : 140} lines={moon ? ['The same sky,', 'nine hours on.'] : ['One sky,', 'and nobody looking up.']} />
      <Grain id={id} />
    </>
  )
}

/** Light's first page. */
export const Noon = ({ href }: { href: string }) => <Scene href={href} title="Noon" bg="#ece8e0" ink="#23201d" art={(f) => <Sky f={f} />} />
/** Light's second page. */
export const Moon = ({ href }: { href: string }) => <Scene href={href} title="Moon" bg="#66738a" ink="#fff" art={(f) => <Sky f={f} moon />} />
