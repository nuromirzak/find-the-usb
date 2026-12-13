import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createDrawings } from '../src/campus/build.ts'
import { CollisionWorld, Walker } from '../src/campus/navigation.ts'
import { Dynamics } from '../src/game/dynamics.ts'
import { SlidingPane } from '../src/campus/motion.ts'

const campus = createDrawings()
const thresholds = campus.flatMap((d) => d.doors)
function point(p, x, y, z) {
  return {
    x: p.x + Math.cos(p.yaw) * x + Math.sin(p.yaw) * z,
    z: p.z + Math.cos(p.yaw) * z - Math.sin(p.yaw) * x,
    y: p.y + y,
  }
}
test('Every automatic door blocks a ray when shut and clears the opening in both directions', () => {
  const world = new CollisionWorld(campus.flatMap((d) => d.blocks))
  assert.ok(thresholds.length >= 8)
  for (const door of thresholds) {
    const motor = new SlidingPane(door, world)
    const from = point(door, 0, 1, 0.36)
    const to = point(door, 0, 1, -0.36)
    const above = point(door, 0, 6, 0)
    assert.ok(world.obstructed(from, to))
    assert.equal(world.soundShadow(from, to), 1)
    for (const sensor of [from, to]) {
      motor.advance(0.65, above)
      assert.equal(motor.fraction, 0)
      for (let i = 0; i < 30; i++) motor.advance(1 / 60, sensor)
      assert.equal(motor.fraction, 1)
      assert.equal(world.obstructed(from, to), false, JSON.stringify(door))
      assert.equal(world.soundShadow(from, to), 0)
      assert.ok(world.free(door.x, door.y, door.z))
      for (let i = 0; i < 100; i++) motor.advance(0.04, above)
      assert.equal(motor.fraction, 0)
      assert.ok(world.obstructed(from, to))
    }
  }
})
test('A runner never sticks to the glass, even at 10 Hz', () => {
  for (const f of [10, 24, 60, 144]) {
    const door = thresholds[0]
    const world = new CollisionWorld([])
    const motor = new SlidingPane(door, world)
    const walker = new Walker(world)
    const at = point(door, 0.21, 0, 2.97)
    walker.place(at.x, at.y, at.z, door.yaw)
    for (let i = 0; i < f; i++) {
      motor.advance(1 / f, walker)
      walker.update(1 / f, { forward: 1, right: 0, sprint: true })
    }
    assert.ok(walker.travel > 4, 'stuck at ' + f)
  }
})
test('A thrown ball bounces off a closed door and a ball in the opening prevents closing', () => {
  const door = { x: 0, y: 0, z: 0, yaw: 0, side: 1, w: 1.6, h: 2.3, d: 0.053 }
  const world = new CollisionWorld([])
  const sim = new Dynamics([], [{ x: 0, y: 0.72, z: 0.85, yaw: 0, kind: 'ball', area: 'test' }])
  const pane = new SlidingPane(door, world, sim)
  const ball = sim.bodies[0]
  ball.wakeUp()
  ball.velocity.z = -4
  for (let i = 0; i < 19; i++) sim.tick(1 / 60, door)
  assert.ok(ball.position.z > 0.19 && ball.velocity.z > 0)
  pane.advance(1, { x: 0, y: 0, z: 0.76 })
  ball.position.set(0.06, 0.129, 0.015)
  ball.sleep()
  for (let i = 0; i < 100; i++) pane.advance(0.1, { x: -9, y: 0, z: -8 })
  assert.equal(pane.fraction, 1)
  ball.position.z = 1.2
  for (let i = 0; i < 100; i++) pane.advance(0.1, { x: -9, y: 0, z: -8 })
  assert.equal(pane.fraction, 0)
})
