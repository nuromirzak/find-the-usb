import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDrawings } from '../src/campus/build.ts'
import { rise } from '../src/campus/kit.ts'
import { CollisionWorld, groundAt } from '../src/campus/navigation.ts'
import { team, bodyBounds } from '../src/people/positions.ts'
import { routes } from '../src/people/indoor-paths.ts'
import { Walker } from '../src/people/indoor-motion.ts'

const drawings = createDrawings()
// Keep the full swept volume of every door solid for all of these tests.
const sweep = drawings
  .flatMap((d) => d.doors)
  .map((gate) => {
    const shift = gate.side * (gate.w + 0.044)
    return {
      ...gate,
      x: gate.x + (Math.cos(gate.yaw) * shift) / 2,
      z: gate.z - (Math.sin(gate.yaw) * shift) / 2,
      w: gate.w + Math.abs(shift),
    }
  })
const world = new CollisionWorld([...drawings.flatMap((d) => d.blocks), ...sweep, ...team.map(bodyBounds)])

function check(person) {
  const { x, y, z, route } = person
  assert.equal(groundAt(x, z, y), y, route.title)
  assert.ok(world.free(x, y + 0.002, z, 0.347, 1.89), route.title)
}

test('Ten indoor visitors reach both destinations, pause and turn without crossing walls, staff, stairs or doors', () => {
  assert.equal(routes.length, 10)
  assert.equal(new Set(routes.map((route) => route.lookId)).size, 10)
  for (const y of [0, rise]) assert.equal(routes.filter((route) => route.y === y).length, 5)
  for (const r of routes) {
    const p = new Walker(r, world)
    let stops = 0,
      standing = 0
    const opposite = { x: 0, y: r.y === 0 ? rise + 1.62 : 1.62, z: 0 }
    for (let i = 0; i < 3000 && stops < 3; i++) {
      const dt = [1 / 60, 1 / 30, 0.054, 0.1][i % 4]
      const { x, z, yaw, wait } = p
      // Crossing the same x,z a storey away must never provoke a detour.
      opposite.x = x
      opposite.z = z
      p.update(dt, opposite)
      check(p)
      assert.equal(p.focus, 0, r.title)
      assert.ok(Number.isFinite(p.yaw + p.pivot + p.gaze + p.walking + p.distance), r.title)
      assert.ok(Math.abs(p.yaw - yaw) <= 3.36 * dt, r.title)
      assert.ok(Math.hypot(p.x - x, p.z - z) <= r.pace * dt + 1e-6, r.title)
      if (p.wait > 0 && wait === 0) {
        const [a, b] = stops % 2 ? r.via[0] : r.via.at(-1)
        assert.ok(Math.hypot(p.x - a, p.z - b) < 1e-5, r.title)
        stops++
      }
      if (p.wait > 0 && p.walking < 0.01) standing += dt
    }
    assert.equal(stops, 3, r.title)
    assert.ok(standing > 3.7, r.title)
  }
})

test('Visitors pass a stationary reader on either shoulder, even at turns and at destinations', () => {
  for (const r of routes) {
    const samples = [r.via[0]]
    for (let i = 1; i < r.via.length; i++) {
      const [x0, z0] = r.via[i - 1],
        [x1, z1] = r.via[i]
      const count = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 3)
      for (let j = 1; j <= count; j++)
        samples.push([x0 + ((x1 - x0) * j) / count, z0 + ((z1 - z0) * j) / count])
    }
    for (const [x, z] of samples) {
      const p = new Walker({ ...r, start: 0 }, world)
      const eye = { x, y: r.y + 1.62, z }
      const before = world.nearby(x, z).length
      let stops = 0,
        gap = Infinity
      for (let i = 0; i < 3000 && stops < 2; i++) {
        const wait = p.wait
        p.update(1 / 30, eye)
        check(p)
        if (i > 30) gap = Math.min(gap, Math.hypot(p.x - x, p.z - z))
        if (p.wait > 0 && wait === 0) stops++
      }
      assert.equal(stops, 2, r.title + ' at ' + x + ', ' + z)
      assert.ok(gap > 0.55 && gap < 1.2, r.title + ' gap ' + gap)
      assert.ok(world.free(x, r.y + 0.002, z), r.title)
      assert.equal(world.nearby(x, z).length, before, r.title)
    }
  }
})

test('A head-on sprint gets right of way, including at a low frame rate', () => {
  for (const r of routes) {
    const legs = r.via.slice(1).map(([x, z], i) => {
      const [a, b] = r.via[i]
      return { x, z, a, b, length: Math.hypot(x - a, z - b) }
    })
    const { x, z, a, b, length } = legs.sort((a, b) => b.length - a.length)[0]
    const tx = (x - a) / length,
      tz = (z - b) / length
    for (const dt of [1 / 60, 0.1]) {
      const p = new Walker(
        {
          ...r,
          via: [
            [a, b],
            [x, z],
          ],
          start: 0,
        },
        world,
      )
      let gap = Infinity,
        looked = false
      for (let d = 0; d < length; d += 5.28 * dt) {
        const eye = { x: x - d * tx, y: r.y + 1.62, z: z - d * tz }
        p.update(dt, eye)
        check(p)
        assert.ok(world.free(eye.x, r.y + 0.002, eye.z), r.title)
        gap = Math.min(gap, Math.hypot(p.x - eye.x, p.z - eye.z))
        if (p.focus > 0.08) looked = true
      }
      assert.ok(gap > 0.56, r.title + ' gap ' + gap)
      assert.ok(looked, r.title)
    }
  }
})
