import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Coffee, fillLimit, radius, edge, bottom, rim } from '../src/game/liquid.ts'
test('Tipping a mug conserves contents and puts the surface at world level', () => {
  for (const hz of [10, 24, 60, 120, 144]) {
    const cup = new Coffee()
    let drops = 0
    for (let i = 0; i < hz; i++) drops += cup.pour(0.97, 1 / hz)
    assert.equal(drops, 0)
    for (let i = 0; i < hz; i++) drops += cup.pour(0.7, 1 / hz)
    const n = { x: Math.sqrt(1 - 0.49), y: 0.7, z: 0 }
    const plane = cup.height(n)
    for (let i = 0; i < 32; i++) {
      const p = {}
      edge(n, Math.cos(i * 0.19635), Math.sin(i * 0.19635), plane, p)
      assert.ok(p.y >= bottom && p.y <= rim)
      assert.ok(Math.abs(Math.hypot(p.x, p.z) - radius(p.y)) < 0.00001)
      assert.ok(Math.abs(p.x * n.x + p.y * n.y - plane) < 0.00001)
    }
    assert.equal(cup.fill, fillLimit(0.7))
    assert.equal(cup.pour(1, 1), 0)
    assert.ok(cup.fill > 0 && cup.fill < 1)
    for (let i = 0; i < hz; i++) drops += cup.pour(-0.45, 1 / hz)
    assert.equal(drops, 48)
    assert.equal(cup.fill, 0)
    cup.reset()
    assert.equal(cup.fill, 1)
  }
})
