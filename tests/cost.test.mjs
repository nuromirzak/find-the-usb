import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { audit } from '../scripts/cost.mjs'

const sample = () => JSON.parse(readFileSync(new URL('../docs/budget.json', import.meta.url), 'utf8'))
test('the independent Standard quote matches the ccusage snapshot, reasoning counted once', () => {
  const source = sample()
  const r = audit(source)
  assert.equal(r.matches, true)
  assert.equal(r.standardUSD, 294.3975552)
  assert.equal(r.sessions, 11)
  assert.equal(r.maxRequestInput, 246202)
  assert.equal(
    source.sessions.reduce((n, row) => n + row.requests, 0),
    3387,
  )
  assert.equal(r.usage.reasoningOutputTokens, 355900)
  assert.equal(r.usage.totalTokens, 483491256)
  assert.equal(r.usd.outputTokens, 59.00112)
})
test('no stored pricing is distinct from a zero bill', () => {
  const source = sample()
  source.totals.costUSD = 0
  assert.equal(audit(source).matches, false)
  source.totals.unpricedModels = ['gpt-6.3-astra']
  const r = audit(source)
  assert.equal(r.ccusageUSD, null)
  assert.equal(r.matches, null)
  assert.equal(r.standardUSD, 294.3975552)
})
test('request size is checked before accepting an aggregated report', () => {
  const source = sample()
  const row = source.sessions[0]
  delete row.maxRequestInput
  assert.throws(() => audit(source), /assume-short/)
  assert.equal(audit(source, { assumeShort: true }).matches, true)
  row.maxRequestInput = 272000
  assert.equal(audit(source).matches, true)
  row.maxRequestInput++
  assert.throws(() => audit(source, { assumeShort: true }), /Long context/)
})
test('invalid totals, duplicate rows, cache writes and mixed models fail explicitly', () => {
  const source = sample()
  source.totals.outputTokens++
  assert.throws(() => audit(source), /Inconsistent/)
  const other = sample()
  other.sessions.push(other.sessions[0])
  assert.throws(() => audit(other), /Duplicate/)
  const writes = sample()
  writes.sessions[1].models['gpt-6.3-astra'].cacheCreationTokens = 1
  assert.throws(() => audit(writes), /Cache writes/)
  const mixed = sample()
  mixed.sessions[1].models.other = {}
  assert.throws(() => audit(mixed), /only confirmed/)
})
