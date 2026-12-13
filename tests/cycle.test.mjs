import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lighting, profiles, between, presets } from '../src/campus/skies.ts'

test('Every static scene keeps its palette while the twelve-minute cycle returns to clear day', () => {
  for (const name of ['day', 'rain', 'sunset', 'night']) {
    assert.deepEqual(profiles(lighting(name, 380000)), profiles(lighting(name, 0)))
    assert.equal(lighting(name, 290000).from, name)
  }
  const samples = [0, 120, 180, 300, 390, 540, 630, 720].map((t) => profiles(lighting('cycle', t * 1000)))
  assert.equal(samples[0].outside, 1)
  assert.equal(samples[2].direct, presets.sunset.direct)
  assert.equal(samples[4].night, 1)
  assert.deepEqual(samples[0], samples.at(-1))
  assert.equal(samples[5].direct, presets.sunset.direct)
  assert.ok(samples[6].direct > presets.day.direct)
  for (const sample of samples) assert.equal(sample.rain, 0)
})
test('Light transitions are continuous across dawn, dusk, wrap and resume', () => {
  let prev = profiles(lighting('cycle', 0))
  for (let i = 0; i <= 7200; i++) {
    const blend = lighting('cycle', i * 100)
    const current = profiles(blend)
    for (const k of Object.keys(prev)) assert.ok(Math.abs(current[k] - prev[k]) < 0.003)
    assert.ok(between(blend, { day: 0, sunset: 1, night: 0, rain: 0 }) >= 0)
    prev = current
  }
  assert.deepEqual(lighting('cycle', 55000), lighting('cycle', 775000))
})
