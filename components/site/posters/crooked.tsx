import { ALL, Blur, fit, Grain, Note, outline, Scene, type Frame } from './kit'

/** One sheet, folded like a fan and then pulled flat. The title was printed on it before anyone folded it. */
function Sheet({ f, flat }: { f: Frame; flat?: boolean }) {
  const { id, W, H, tall } = f
  const n = tall ? 6 : 8
  const lines = tall ? (flat ? ['Stra', 'ight'] : ['Croo', 'ked']) : [flat ? 'Straight' : 'Crooked']
  const size = fit(W - 90, ...lines)
  const y = tall ? 600 : H / 2 + size * 0.36
  const w = W / n
  const deep = tall ? 58 : 84
  // Panels turned away from the light are narrower than the ones that face it.
  const at = Array.from({ length: n + 1 }, (_, i) => (flat ? i * w : i * w + (i % 2 ? w * 0.16 : 0)))
  const drop = (x: number) => {
    if (flat) return 0
    const i = Math.min(n - 1, Math.max(0, at.findLastIndex((a) => a <= x)))
    const t = (x - at[i]) / (at[i + 1] - at[i])
    return deep * (i % 2 ? 1 - t : t) - deep / 2
  }
  /** Evenly spaced on the sheet, unevenly once it is folded. */
  const bend = (x: number, v: number): [number, number] => {
    const i = Math.min(n - 1, Math.max(0, Math.floor(x / w)))
    const px = at[i] + ((x - i * w) / w) * (at[i + 1] - at[i])
    return [px, v + drop(px)]
  }
  const top = tall ? 210 : 190
  const foot = tall ? 1040 : 735
  const tones = flat ? ['#22352d', '#25392f'] : ['#dfe3d3', '#9fab98']
  return (
    <>
      <defs>
        <linearGradient id={`${id}-a`}>
          <stop offset="0" stopColor={tones[0]} />
          <stop offset="1" stopColor={flat ? '#2a4136' : '#f1f2e6'} />
        </linearGradient>
        <linearGradient id={`${id}-b`}>
          <stop offset="0" stopColor={flat ? '#1b2b24' : '#8b9886'} />
          <stop offset="1" stopColor={tones[1]} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#c3cbb9" />
          <stop offset="1" stopColor="#7f8d7c" />
        </linearGradient>
        <Blur id={`${id}-soft`} by={26} />
      </defs>
      {!flat && <rect {...ALL} fill={`url(#${id}-wall)`} />}
      {!flat && (
        <path d={`M${at.map((a, i) => `${a} ${top + 90 + (i % 2 ? deep / 2 : -deep / 2)}`).join('L')}L${at.map((a, i) => `${a} ${foot + 64 + (i % 2 ? deep * 0.9 : -deep / 2)}`).reverse().join('L')}Z`} fill="#26302a" opacity={0.6} filter={`url(#${id}-soft)`} />
      )}
      {at.slice(0, n).map((a, i) => {
        const b = at[i + 1]
        const [l, r] = flat ? [0, 0] : i % 2 ? [deep / 2, -deep / 2] : [-deep / 2, deep / 2]
        const [t, u] = flat ? [-900, 2300] : [top, foot]
        return <path key={i} d={`M${i ? a : a - 1} ${t + l}L${b + 0.6} ${t + r}V${u + r}L${i ? a : a - 1} ${u + l}Z`} fill={`url(#${id}-${i % 2 ? 'b' : 'a'})`} />
      })}
      {flat && at.slice(1, n).map((a, i) => <rect key={a} x={a - 1} y={-900} width={2} height={3200} fill={i % 2 ? '#fff' : '#000'} opacity={i % 2 ? 0.1 : 0.34} />)}
      <g fill={flat ? '#dfe8d6' : '#1f2b24'}>
        {lines.map((l, i) => (
          <path key={l} d={outline(l, 45, y + i * size * 0.86, size, flat ? undefined : bend)} />
        ))}
      </g>
      <Note f={f} x={tall ? 44 : 47} y={tall ? 130 : 118} lines={flat ? ['Nothing to hide.', 'Look, no creases.'] : ['A perfectly honest man.']} />
      <Grain id={id} amount={0.3} />
    </>
  )
}

/** Concertina's first page. */
export const Crooked = ({ href }: { href: string }) => <Scene href={href} title="Crooked" bg="#a4b09c" ink="#1f2b24" art={(f) => <Sheet f={f} />} />
/** Concertina's second page. */
export const Straight = ({ href }: { href: string }) => <Scene href={href} title="Straight" bg="#22352d" ink="#dfe8d6" art={(f) => <Sheet f={f} flat />} />
