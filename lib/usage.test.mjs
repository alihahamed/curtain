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

test('the lines marked as the reader\'s own are the import and the wrapper', () => {
  const t = by('tear')
  for (const v of [{}, { gravity: 3 }, { gravity: 3, jag: 0.1 }]) {
    const { code, own } = liveUsage(t, { ...defaults(t), ...v })
    const mine = own.map((n) => code.split('\n')[n])
    assert.match(mine[0], /^import/)
    assert.match(mine[1], /<TearTransition/)
    assert.match(mine.at(-1), /<\/TearTransition>$/)
  }
})

test('every look is a setting the controls can reach, and not the default', () => {
  for (const t of transitions)
    for (const { name, values } of t.looks)
      for (const [key, v] of Object.entries(values)) {
        const c = t.controls.find((o) => o.key === key)
        const at = `${t.slug}, ${name}, ${key}`
        assert.ok(c, at)
        assert.notEqual(v, c.def, at)
        if (c.kind === 'select') assert.ok(c.options.includes(v), at)
        if (c.kind === 'range') {
          assert.ok(v >= c.min && v <= c.max, at)
          const steps = (v - c.min) / c.step
          assert.ok(Math.abs(steps - Math.round(steps)) < 1e-6, `${at} is between steps`)
        }
      }
})

test('numeric options are written as numbers', () => {
  const t = by('dither')
  assert.match(liveUsage(t, { ...defaults(t), matrix: '8' }).code, /matrix=\{8\}/)
})
