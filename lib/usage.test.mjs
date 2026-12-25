import assert from 'node:assert/strict'
import test from 'node:test'
import { transitions } from './transitions.ts'
import { liveUsage } from './usage.ts'

const by = (slug) => transitions.find((t) => t.slug === slug)
const defaults = (t) => Object.fromEntries(t.controls.map((c) => [c.key, c.def]))

test('defaults leave the snippet alone', () => {
  for (const t of transitions) assert.equal(liveUsage(t, defaults(t)).code, t.usage)
})

test('every knob reaches the snippet or the stylesheet, on a lit line', () => {
  for (const t of transitions)
    for (const c of t.controls) {
      const v = c.kind === 'range' ? c.max : c.kind === 'color' ? '#123456' : c.options.find((o) => o !== c.def)
      const { code, lit, css } = liveUsage(t, { ...defaults(t), [c.key]: v })
      if (c.kind === 'color') assert.match(css, new RegExp(`--[\\w-]+: ${v};`))
      else if (v !== c.def) assert.ok(lit.some((n) => code.split('\n')[n].includes(`${c.key}=`)), `${t.slug}.${c.key}`)
    }
})

test('a prop the snippet already passes is rewritten, not repeated', () => {
  const t = by('riser')
  assert.match(liveUsage(t, { ...defaults(t), direction: 'left' }).code, /<RiserTransition direction="left">\{children\}/)
})

test('other props in the snippet survive', () => {
  const t = by('spaces')
  const { code } = liveUsage(t, { ...defaults(t), gap: 20 })
  assert.match(code, /routes=\{\['\/', '\/work', '\/about'\]\}\n\s+gap=\{20\}\n/)
})

test('numeric options are written as numbers', () => {
  const t = by('dither')
  assert.match(liveUsage(t, { ...defaults(t), matrix: '8' }).code, /matrix=\{8\}/)
})
