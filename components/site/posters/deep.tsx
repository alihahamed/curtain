import { ALL, Grain, Note, outline, Scene, span, type Frame } from './kit'

const DOWN = ['#e4dccb', '#c3cdbd', '#8fb0a8', '#5a8b89', '#2f6469', '#17444d', '#0a2630']
const UP = ['#2a1a22', '#4a2630', '#77363b', '#a44d43', '#cc7150', '#e59d74', '#f4ceab']

/** Sheets of paper with the title cut through them, each cut a little wider than the one below. Or the same sheets, piled up. */
function Paper({ f, up }: { f: Frame; up?: boolean }) {
  const { id, W, tall } = f
  const size = tall ? 640 : W > 1500 ? 700 : 560
  const y = tall ? 0 : W > 1500 ? 735 : 720
  const word = up ? 'High' : 'Deep'
  const d = tall
    ? outline(word.slice(0, 2), up ? 170 : 95, 600, size) + outline(word.slice(2), up ? 112 : 113, 1010, size)
    : outline(word, (W - span(word) * size) / 2, y, size)
  const step = size * 0.036
  const tones = up ? UP : DOWN
  const n = tones.length - 1
  return (
    <>
      <defs>
        <path id={`${id}-word`} d={d} strokeLinejoin="round" />
        <filter id={`${id}-lift`} filterUnits="userSpaceOnUse" x={-300} y={-700} width={W + 600} height={f.H + 1400}>
          <feDropShadow dx={step * 0.18} dy={step * 0.42} stdDeviation={step * 0.36} floodColor={up ? '#14070d' : '#04161b'} floodOpacity={up ? 0.6 : 0.5} />
        </filter>
        {!up &&
          tones.slice(0, n).map((_, i) => (
            <mask key={i} id={`${id}-hole${i}`} maskUnits="userSpaceOnUse" {...ALL}>
              <rect {...ALL} fill="#fff" />
              <use href={`#${id}-word`} fill="#000" stroke="#000" strokeWidth={step * 2 * (n - 1 - i)} />
            </mask>
          ))}
      </defs>
      {up ? (
        tones.slice(1).map((tone, i) => (
          <g key={tone} filter={`url(#${id}-lift)`}>
            <use href={`#${id}-word`} fill={tone} stroke={tone} strokeWidth={step * 2 * (n - 1 - i)} />
          </g>
        ))
      ) : (
        <>
          <rect {...ALL} fill={tones[n]} />
          {[...tones.slice(0, n).keys()].reverse().map((i) => (
            <g key={i} filter={`url(#${id}-lift)`}>
              <rect {...ALL} fill={tones[i]} mask={`url(#${id}-hole${i})`} />
            </g>
          ))}
        </>
      )}
      <Note f={f} x={tall && !up ? 44 : W - 47} end={!tall || up} y={tall ? 1190 : 118} lines={up ? ['Eleven flights,', 'and no lift.'] : ['Mind the step.', 'And the next one.']} />
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Cutout's first page. */
export const Deep = ({ href }: { href: string }) => <Scene href={href} title="Deep" bg={DOWN[0]} ink="#17343a" art={(f) => <Paper f={f} />} />
/** Cutout's second page. */
export const High = ({ href }: { href: string }) => <Scene href={href} title="High" bg={UP[0]} ink="#f4ceab" art={(f) => <Paper f={f} up />} />
