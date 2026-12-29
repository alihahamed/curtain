/**
 * The rules the library is kept by (CLAUDE.md, "Invariants"), so that breaking
 * one fails here and not in somebody's project.
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const list = (path) => readdirSync(new URL(`../${path}`, import.meta.url))

test('components/ is a true copy of registry/transitions/', () => {
  for (const file of list('registry/transitions')) assert.equal(read(`components/${file}`), read(`registry/transitions/${file}`), file)
})
