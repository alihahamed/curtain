/**
 * The rules the library is kept by (CLAUDE.md, "Invariants"), so that breaking
 * one fails here and not in somebody's project.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import { thumbs } from './thumbs.ts'
import { transitions } from './transitions.ts'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const list = (path) => readdirSync(new URL(`../${path}`, import.meta.url))

test('components/ is a true copy of registry/transitions/', () => {
  for (const file of list('registry/transitions')) assert.equal(read(`components/${file}`), read(`registry/transitions/${file}`), file)
})

const shipped = transitions.filter((t) => t.ready)
const registry = JSON.parse(read('registry.json'))

test('what the site lists is what can be installed', () => {
  assert.deepEqual(registry.items.map((i) => i.name).sort(), shipped.map((t) => t.slug).sort())
  for (const t of shipped) {
    const item = registry.items.find((i) => i.name === t.slug)
    assert.deepEqual([...(item.dependencies ?? [])].sort(), [...t.dependencies].sort(), `${t.slug} pulls in what its page says`)
  }
})

test('the built bundles hold the source as it is now', () => {
  for (const { name, files } of registry.items) {
    const built = JSON.parse(read(`public/r/${name}.json`))
    for (const { path } of files) assert.equal(built.files.find((f) => f.path === path)?.content, read(path), `${name}: npx shadcn build`)
  }
})

test('every transition has two pages to play over, with words of their own', () => {
  const demos = read('components/site/demo-page.tsx')
  for (const { slug } of transitions) {
    for (const page of ['layout.tsx', 'page.tsx', 'b/page.tsx']) assert.ok(read(`app/preview/${slug}/${page}`), slug)
    assert.match(demos, new RegExp(`^  ${slug}: \\{ layout: `, 'm'), `${slug} has no line in demos`)
  }
})

test('everything in the gallery has been filmed, for both themes', () => {
  assert.deepEqual(Object.keys(thumbs).sort(), shipped.map((t) => t.slug).sort())
  const films = list('public/thumbs')
  for (const slug of Object.keys(thumbs))
    for (const theme of ['dark', 'light'])
      for (const kind of ['mp4', 'webp']) assert.ok(films.includes(`${slug}-${theme}.${kind}`), `${slug}-${theme}.${kind}`)
})
