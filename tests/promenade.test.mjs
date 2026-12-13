import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDrawings } from '../src/campus/build.ts'
import { halfWidth, halfDepth } from '../src/campus/layout.ts'
import { CollisionWorld, Walker } from '../src/campus/navigation.ts'
import { SlidingPane } from '../src/campus/motion.ts'
import { promenade } from '../src/people/footpath.ts'
import { restorePlayer } from '../src/game/checkpoint.ts'
import { Dynamics } from '../src/game/dynamics.ts'
const drawings = createDrawings()
const blocks = drawings.flatMap((d) => d.blocks)
const doors = drawings.flatMap((d) => d.doors).filter((door) => door.z > 37 && Math.abs(door.x) < 2)

test('Walk out of reception through the full-height paired doors and return without a step', () => {
  assert.equal(doors.length, 2)
  for (const frequency of [10, 60, 120]) {
    const world = new CollisionWorld(blocks)
    const motors = doors.map((d) => new SlidingPane(d, world))
    const player = new Walker(world)
    player.place(0, 0, 33, Math.PI)
    for (let k = 0; k < 2; k++) {
      player.yaw = k ? 0 : Math.PI
      for (let n = 0; n < frequency * 1.52; n++) {
        motors.forEach((m) => m.advance(1 / frequency, player))
        player.update(1 / frequency, { forward: 1, right: 0, sprint: true })
        assert.ok(player.grounded)
      }
      assert.ok(k ? player.z < 34.5 : player.z > 40.3, 'Blocked at ' + player.z)
      assert.ok(motors.every((m) => m.fraction === 1))
    }
  }
})

test('Both sidewalk routes have clear corners and saves restore outside on the ground floor only', () => {
  const world = new CollisionWorld(blocks)
  const player = new Walker(world)
  for (const r of [1.27, 2.644]) {
    const lane = promenade(r)
    for (let t = 0; t < lane.length; t += 0.15) {
      const { x, z } = lane.point(t)
      assert.ok(world.free(x, -0.032, z, 0.305), JSON.stringify({ x, z }))
      assert.equal(world.free(x, 5.4, z), false)
    }
  }
  assert.ok(restorePlayer(player, [0, -0.032, halfDepth + 1.6, 0, 0]))
  assert.ok(Math.abs(player.y + 0.032) < 0.001)
  assert.equal(restorePlayer(player, [0, 5.4, halfDepth + 1.6, 0, 0]), false)
  assert.equal(world.free(halfWidth + 9.6, 0, 0), false)
})

test('A carried object can be put down on the outdoor pavement and stays there', () => {
  const site = { kind: 'ball', x: 2, y: 0, z: 40.2, yaw: 0, area: 'entrance' }
  const sim = new Dynamics(blocks, [site])
  const ball = sim.bodies[0]
  ball.position.y = 1.53
  ball.wakeUp()
  for (let n = 0; n < 300; n++) sim.tick(1 / 60, { x: 5, y: 0, z: 40 })
  assert.ok(Math.abs(ball.position.y - 0.0855) < 0.01)
  assert.ok(Math.abs(ball.position.z - site.z) < 0.015)
})
test('Moving pedestrians leave no phantom blocks at cell boundaries', () => {
  const world = new CollisionWorld([])
  const move = world.roamingBox({ x: 0, y: 0, z: 0, w: 0.36, d: 0.36, h: 1.74, yaw: 0 })
  const path = promenade(1.27)
  for (let t = 0; t < path.length; t += 0.121) {
    const p = path.point(t),
      old = path.point(t - 1.6)
    move(p.x, p.z)
    assert.equal(world.free(p.x, 0, p.z), false)
    assert.equal(world.free(old.x, 0, old.z), true)
    assert.ok(world.nearby(p.x, p.z).length === 1)
  }
  move(1000, 0)
  for (let t = 0; t < path.length; t += 0.78) {
    const p = path.point(t)
    assert.equal(world.nearby(p.x, p.z).length, 0)
  }
})
