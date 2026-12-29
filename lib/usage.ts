import type { TransitionMeta } from './transitions'

/** `gravity={2.4}` or `paper="kraft"`. Numeric options arrive from a select as strings. */
const attr = (name: string, v: string | number) =>
  typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(v) ? `${name}={${v}}` : `${name}="${v}"`

/**
 * The usage snippet with the reader's own settings written into it, so what
 * they copy is what they just watched. Only what differs from a default is
 * added; a snippet that already passes a prop has that one rewritten.
 *
 * `own` is the lines the reader adds: the import and the wrapper. The rest is
 * the layout they already have.
 *
 * Colours that are CSS variables rather than props come back separately, since
 * they belong in the stylesheet.
 */
export function liveUsage(
  t: Pick<TransitionMeta, 'usage' | 'controls'>,
  values: Record<string, string | number>,
) {
  const changed = t.controls.filter((c) => values[c.key] !== undefined && values[c.key] !== c.def)
  const vars = changed.flatMap((c) =>
    c.kind === 'color' ? [`  ${c.cssVar}: ${values[c.key]};`] : [],
  )
  const css = vars.length ? `html:root {\n${vars.join('\n')}\n}` : null

  const lines = t.usage.split('\n')
  const imports = lines.flatMap((l, i) => (l.startsWith('import ') ? [i] : []))
  const at = lines.findIndex((l) => /^\s*<\w+Transition\b.*>\{children\}</.test(l))
  const props = changed.filter((c) => c.kind !== 'color')
  if (!props.length) return { code: t.usage, lit: [] as number[], own: [...imports, at], css }

  const [, pad, tag, rest] = lines[at].match(/^(\s*)<(\w+)(.*)>\{children\}</)!

  const attrs = (rest.match(/\w+=(?:"[^"]*"|\{[^}]*\})/g) ?? []).map((text) => ({ text, lit: false }))
  for (const c of props) {
    const next = { text: attr(c.key, values[c.key]), lit: true }
    const i = attrs.findIndex((a) => a.text.startsWith(`${c.key}=`))
    if (i < 0) attrs.push(next)
    else attrs[i] = next
  }

  if (attrs.length === 1) {
    lines[at] = `${pad}<${tag} ${attrs[0].text}>{children}</${tag}>`
    return { code: lines.join('\n'), lit: [at], own: [...imports, at], css }
  }
  const lit = attrs.flatMap((a, i) => (a.lit ? [at + 1 + i] : []))
  const wrapper = [`${pad}<${tag}`, ...attrs.map((a) => `${pad}  ${a.text}`), `${pad}>`, `${pad}  {children}`, `${pad}</${tag}>`]
  lines.splice(at, 1, ...wrapper)
  return { code: lines.join('\n'), lit, own: [...imports, ...wrapper.map((_, i) => at + i)], css }
}
