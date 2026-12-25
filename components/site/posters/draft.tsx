import { ALL, fit, Grain, nodes, Note, outline, Scene, type Frame } from './kit'

const BLUE = '#2c56e8'

/** A title with the working still showing, and then without. */
function Work({ f, done }: { f: Frame; done?: boolean }) {
  const { id, W, tall } = f
  const lines = tall ? (done ? ['Fin', 'al'] : ['Dra', 'ft']) : [done ? 'Final' : 'Draft']
  const size = tall ? fit(800, 'Dra') : fit(W - 100, 'Draft')
  const base = tall ? [560, 1040] : [W > 1500 ? 770 : 740]
  const x = 50
  const r = tall ? 5 : W > 1500 ? 6 : 5
  if (done)
    return (
      <>
        <defs>
          <linearGradient id={`${id}-sheen`} gradientUnits="userSpaceOnUse" x1="0" y1={base[0] - size * 0.7} x2={W * 0.35} y2={base[base.length - 1]}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.5" stopColor="#dfe3f1" />
            <stop offset="1" stopColor="#97a5d6" />
          </linearGradient>
          <radialGradient id={`${id}-room`} cx="0.2" cy="0.1" r="0.95">
            <stop offset="0" stopColor="#4a5fae" />
            <stop offset="1" stopColor="#4a5fae" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect {...ALL} x={-200} y={-200} width={W + 400} height={f.H + 400} fill={`url(#${id}-room)`} />
        <g fill={`url(#${id}-sheen)`}>
          {lines.map((l, i) => (
            <path key={l} d={outline(l, x, base[i], size)} />
          ))}
        </g>
        <Note f={f} x={tall ? 44 : W - 47} end={!tall} y={tall ? 1150 : 140} lines={['Nobody will ever know', 'how long it took.']} />
        <Grain id={id} amount={0.24} />
      </>
    )
  return (
    <>
      <defs>
        <pattern id={`${id}-squares`} width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke={BLUE} strokeWidth="1" opacity="0.13" />
        </pattern>
        <pattern id={`${id}-hatch`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <path d="M0 0H11" stroke="#22242a" strokeWidth="1.6" opacity="0.5" />
        </pattern>
      </defs>
      <rect {...ALL} fill={`url(#${id}-squares)`} />
      {base.map((y, n) => {
        const { on, arms } = nodes(lines[n], x, y, size)
        return (
          <g key={y}>
            {([['top', 0.66], ['middle', 0.513], ['foot', 0]] as const).map(([name, up]) => (
              <g key={name}>
                <path d={`M-900 ${y - up * size}H2700`} stroke={BLUE} strokeWidth="1.2" strokeDasharray="7 7" opacity="0.7" />
              </g>
            ))}
            {/* Half inked, which is as far as anyone had got. */}
            <path d={outline(lines[n], x, y, size)} fill={`url(#${id}-hatch)`} stroke="#22242a" strokeWidth={2} />
            <g stroke={BLUE} strokeWidth="1.3" fill="none">
              <path d={arms.map(([a, b, c, d, e, g]) => `M${a} ${b}L${c} ${d}L${e} ${g}`).join('')} />
              <path d={arms.map(([, , c, d]) => `M${c - r * 0.75} ${d}a${r * 0.75} ${r * 0.75} 0 1 0 ${r * 1.5} 0a${r * 0.75} ${r * 0.75} 0 1 0 ${-r * 1.5} 0`).join('')} fill="#eceae3" />
              <path d={on.map(([a, b]) => `M${a - r} ${b - r}h${2 * r}v${2 * r}h${-2 * r}Z`).join('')} fill={BLUE} />
            </g>
          </g>
        )
      })}
      <Note f={f} x={tall ? 44 : W - 47} end={!tall} y={tall ? 1150 : 140} lines={['Version nine,', 'and the f is still wrong.']} />
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Crayon's first page. */
export const Draft = ({ href }: { href: string }) => <Scene href={href} title="Draft" bg="#eceae3" ink="#22242a" art={(f) => <Work f={f} />} />
/** Crayon's second page. */
export const Final = ({ href }: { href: string }) => <Scene href={href} title="Final" bg="#1c2550" ink="#fff" art={(f) => <Work f={f} done />} />
