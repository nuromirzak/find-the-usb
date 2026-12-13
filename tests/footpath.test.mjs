import { test } from 'node:test'
import assert from 'node:assert/strict'
import { promenade } from '../src/people/footpath.ts'
import { halfWidth, halfDepth } from '../src/campus/layout.ts'

test('Pedestrians walk at constant ground speed through all four corners in either direction', () => {
  for (const r of [1.27, 2.644]) {
    const { length, point } = promenade(r)
    for (let k = -2000; k <= 2000; k++) {
      const t = (k * length) / 2000
      const a = point(t),
        b = point(t + 0.002)
      const gap = Math.hypot(Math.max(0, Math.abs(a.x) - halfWidth), Math.max(0, Math.abs(a.z) - halfDepth))
      assert.ok(Math.abs(r - gap) < 1e-7)
      assert.ok(Math.abs((b.x - a.x) / 0.002 - Math.sin(a.yaw)) < 0.002)
      assert.ok(Math.abs((b.z - a.z) / 0.002 - Math.cos(a.yaw)) < 0.002)
    }
  }
})
