import assert from 'node:assert/strict'
import test from 'node:test'
import { Pool, table } from '../src/game/billiards.ts'

function settle(sim, fps = 30) {
  let n = 0
  while (sim.moving && n < fps * 24) {
    sim.tick(1 / fps)
    n++
  }
  assert.equal(sim.moving, false, 'Stopped after a bounded shot')
  for (const b of sim.balls)
    if (!b.out) {
      assert.ok(Math.abs(b.x) < table.halfX && Math.abs(b.z) < table.halfZ)
      assert.equal(Math.hypot(b.vx, b.vz), 0)
    }
}

test('The cue only strikes once and the diamond breaks deterministically', () => {
  const events = []
  const sim = new Pool((name, b, v) => events.push({ name, id: b.id, v }))
  assert.equal(sim.score, 0)
  assert.ok(sim.aimLength(0) > 1 && sim.aimLength(0) < 1.27)
  assert.ok(sim.shoot(0, 1))
  assert.equal(sim.shoot(1, 0.42), false)
  settle(sim, 10)
  assert.equal(sim.strokes, 1)
  assert.ok(events.filter((v) => v.name === 'pool').length >= 3)
  assert.ok(sim.balls.filter((b) => Math.abs(b.z) > 0.12 || b.out).length > 3)
  const copy = new Pool()
  copy.shoot(0, 1)
  settle(copy, 143)
  assert.deepEqual(sim.balls, copy.balls)
})
test('A scratch puts the cue back on an empty patch and leaves the score alone', () => {
  const sim = new Pool()
  assert.ok(sim.shoot(Math.PI * 0.25, 0.9))
  settle(sim)
  assert.equal(sim.cue.out, false)
  assert.equal(sim.cue.x, -0.635)
  assert.equal(sim.cue.z, 0)
  assert.equal(sim.scratches, 1)
  assert.equal(sim.score, 0)
})
test('Real contact transfers momentum into a pocket, winning allows re-rack', () => {
  const sim = new Pool()
  for (const b of sim.balls.slice(2)) b.out = true
  Object.assign(sim.balls[1], { x: 0, z: 0.25 })
  sim.cue.x = 0
  assert.ok(sim.shoot(Math.PI / 2, 0.54))
  settle(sim)
  assert.equal(sim.score, 9)
  assert.equal(sim.shoot(0, 1), false)
  sim.reset()
  assert.deepEqual(sim.balls, new Pool().balls)
  assert.equal(sim.strokes, 0)
})
test('Varied angles and speeds stay on the table', () => {
  const sim = new Pool()
  for (let i = 0; i < 190; i++) {
    if (sim.score === 9) sim.reset()
    assert.ok(sim.shoot(i * 2.39996, (1 + (i % 17)) / 17))
    settle(sim, 20)
  }
})
