import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sunDepth, depthAt } from '../src/campus/sun.ts'
import { createDrawings } from '../src/campus/build.ts'
const pane = {
  mat: 'glass',
  shape: 'box',
  x: -0.94,
  y: 1.5,
  z: 35.5,
  w: 1,
  h: 1,
  d: 0.05,
  yaw: 0,
  rx: 0,
  rz: 0,
}
test('A daylight ray crosses glass, strikes the table and misses the upper storey', () => {
  const blocker = { ...pane, mat: 'oak', x: 0.94 }
  const data = sunDepth([{ parts: [pane, blocker] }])
  assert.ok(depthAt(data, 0, 2.8, 0, 0) > 1.8 && depthAt(data, 0, 2.8, 0, 0) < 2.05)
  assert.ok(depthAt(data, -1.88, 2.8, 0, 0) > 10)
  assert.ok(depthAt(data, 0, 2.8, 1, 0) > 10)
  assert.ok(depthAt(data, 0, 2.8, 0, 1) > 10)
  const angled = sunDepth([{ parts: [{ ...blocker, yaw: 1.24 }] }])
  // The centre of the first texel right of x=0 lies 1/64 m from the ray origin.
  const turned = depthAt(angled, 0, 2.8, 0, 0)
  const lateral = Math.sin(1.24) * (1 / 64 + 0.47 * turned - 0.94) + Math.cos(1.24) * (2 - turned)
  assert.ok(turned < 1.95 && Math.abs(lateral + 0.025) < 0.004)
})
test('Real roller shades cut off only the top of their own opening', () => {
  const campus = createDrawings()
  const curtains = campus
    .flatMap((d) => d.parts)
    .filter((p) => p.mat === 0xc2bdab && p.z > 37.3 && p.z < 37.5 && p.h > 0.3)
  assert.ok(curtains.length > 10)
  const field = sunDepth(campus)
  for (const p of curtains) {
    const story = Number(p.y > 5.3)
    const height = p.y - 5.4 * story
    for (const mode of [0, 1]) {
      assert.ok(depthAt(field, p.x, height, story, mode) < 0.3)
      assert.ok(depthAt(field, p.x, 1.4, story, mode) > 0.3)
    }
  }
})
