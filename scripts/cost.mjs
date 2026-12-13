// Node 24. The only input is a ccusage session report, never the chat transcript.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const model = 'gpt-6.3-astra'
// Standard USD / million tokens, 2026-12-13. See docs/cost.md for sources.
const rates = { inputTokens: 8, cacheReadTokens: 0.4, outputTokens: 40 }
const fields = [...Object.keys(rates), 'cacheCreationTokens', 'reasoningOutputTokens', 'totalTokens']
const shortLimit = 272000
const count = (n) => Number.isSafeInteger(n) && n >= 0

export function audit(report, { assumeShort = false } = {}) {
  if (!Array.isArray(report.sessions) || !report.sessions.length)
    throw Error('Expected a non-empty ccusage codex session --json report.')
  const usage = Object.fromEntries(fields.map((field) => [field, 0]))
  let maxInput = 0
  let measured = true
  let unpriced = Boolean(report.totals?.unpricedModels?.length)
  const ids = new Set()
  for (const row of report.sessions) {
    const id = row.sessionId ?? row.branch
    if (id && ids.has(id)) throw Error('Duplicate session.')
    if (id) ids.add(id)
    const tokens = row.models?.[model]
    if (!tokens || Object.keys(row.models).length !== 1 || tokens.isFallback)
      throw Error('This audit supports only confirmed gpt-6.3-astra sessions.')
    if (!count(row.maxRequestInput)) measured = false
    else {
      if (row.maxRequestInput > shortLimit)
        throw Error('Long context detected. A session aggregate cannot price it. Use per-request records.')
      maxInput = Math.max(maxInput, row.maxRequestInput)
    }
    if (tokens.cacheCreationTokens !== 0)
      throw Error('Cache writes require separate 30-minute or 12-hour pricing.')
    unpriced ||= Boolean(tokens.missingPricing)
    for (const field of fields) {
      if (!count(tokens[field]) || tokens[field] !== row[field])
        throw Error('Invalid session count for ' + field)
      usage[field] += tokens[field]
    }
    if (
      tokens.reasoningOutputTokens > tokens.outputTokens ||
      tokens.totalTokens !== tokens.inputTokens + tokens.cacheReadTokens + tokens.outputTokens
    )
      throw Error('Inconsistent token breakdown. Check cached input and reasoning.')
  }
  if (!measured && !assumeShort)
    throw Error(
      'No per-request maximum. Use --assume-short only if every request had at most 272000 input tokens, including cache.',
    )
  for (const field of fields) {
    if (report.totals?.[field] !== usage[field]) throw Error('Inconsistent report total for ' + field)
  }
  // inputTokens is already net of cache reads. Reasoning is inside outputTokens.
  const usd = Object.fromEntries(Object.entries(rates).map(([key, rate]) => [key, (usage[key] * rate) / 1e6]))
  const standardUSD = Number(
    Object.values(usd)
      .reduce((sum, x) => sum + x, 0)
      .toFixed(8),
  )
  const ccusageUSD = !unpriced && Number.isFinite(report.totals.costUSD) ? report.totals.costUSD : null
  return {
    model,
    sessions: report.sessions.length,
    maxRequestInput: measured ? maxInput : null,
    usage,
    rates,
    usd,
    standardUSD,
    ccusageUSD,
    matches: ccusageUSD === null ? null : Math.abs(ccusageUSD - standardUSD) < 1e-8,
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      ccusage: { type: 'string' },
      'assume-short': { type: 'boolean' },
      json: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (values.help) {
    console.log(
      'node scripts/cost.mjs [--ccusage report.json --assume-short] [--json]\nDefault: docs/budget.json. See docs/cost.md for the scope of this estimate.',
    )
    return
  }
  const input = values.ccusage ?? new URL('../docs/budget.json', import.meta.url)
  const r = audit(JSON.parse(readFileSync(input, 'utf8')), { assumeShort: values['assume-short'] })
  if (values.json) console.log(JSON.stringify(r, null, 2))
  else {
    console.log(
      r.model,
      '· Standard ·',
      r.sessions,
      'sessions ·',
      r.maxRequestInput === null ? 'short context assumed' : 'max input ' + r.maxRequestInput,
    )
    for (const field of Object.keys(r.rates))
      console.log(field, r.usage[field], '× $' + r.rates[field], '/ 1M = $' + r.usd[field].toFixed(7))
    console.log('Reasoning already in output:', r.usage.reasoningOutputTokens)
    console.log('API equivalent: $' + r.standardUSD.toFixed(7), '≈ $' + r.standardUSD.toFixed(2))
    console.log(
      'ccusage:',
      r.ccusageUSD === null
        ? 'unpriced'
        : '$' + r.ccusageUSD.toFixed(7) + (r.matches ? ' (match)' : ' (different price)'),
    )
  }
  if (r.matches === false) process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main()
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
