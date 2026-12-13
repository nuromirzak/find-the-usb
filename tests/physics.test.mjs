import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Dynamics } from '../src/game/dynamics.ts'
import { rise } from '../src/campus/kit.ts'
const origin = { x: 0, y: 0, z: 0, yaw: 0, area: 'play' }
const wall = { ...origin, x: 1, w: 0.045, h: 2.5, d: 5 }
test('Carry, release, bounce off a partition, go to sleep and reset', () => {
  const sounds = []
  const sim = new Dynamics([wall], [{ ...origin, kind: 'ball' }], (...e) => sounds.push(e[0]))
  const ball = sim.bodies[0]
  assert.ok(!sim.tick(0.01, origin))
  assert.ok(sim.take(0))
  const hand = { x: 0.22, y: 1.35, z: 0 }
  for (let i = 0; i < 40; i++) sim.tick(0.016, hand)
  assert.ok(ball.position.distanceTo(hand) < 0.07)
  assert.ok(sim.release({ x: 1, y: 0.07, z: 0 }))
  let bounced = false
  for (let i = 0; i < 820; i++) {
    sim.tick(1 / 60, hand)
    if (ball.velocity.x < 0) bounced = true
    assert.ok(ball.position.x < 0.94)
  }
  assert.ok(bounced)
  assert.ok(sounds.includes('ball'))
  assert.ok(Math.abs(ball.position.y - 0.128) < 0.01)
  assert.ok(!sim.tick(0.02, hand))
  sim.reset()
  assert.equal(ball.position.x, 0)
  assert.equal(sim.held, -1)
})
test('Props stay on the correct floor and high shelves support a parcel', () => {
  const table = { ...origin, y: rise, w: 2, h: 1, d: 2 }
  const sim = new Dynamics(
    [table],
    [
      { ...origin, kind: 'parcel', y: rise + 1 },
      { ...origin, kind: 'mug', x: 3, y: rise },
    ],
  )
  for (const body of sim.bodies) {
    body.position.y += 0.5
    body.wakeUp()
  }
  for (let i = 0; i < 360; i++) sim.tick(1 / 60, origin)
  assert.ok(Math.abs(sim.bodies[0].position.y - rise - 1.116) < 0.019)
  assert.ok(Math.abs(sim.bodies[1].position.y - rise - 0.074) < 0.025)
})
test('An object lost below the floor returns home', () => {
  const sim = new Dynamics([], [{ ...origin, kind: 'cube' }])
  const cube = sim.bodies[0]
  cube.position.set(60, -10, 45)
  cube.wakeUp()
  sim.tick(1 / 60, origin)
  assert.equal(cube.position.x, 0)
  assert.ok(cube.position.y > 0)
})

test('Turn a held parcel with a damped angular grip and let go without snapping its orientation', () => {
  const sim = new Dynamics([], [{ ...origin, kind: 'parcel' }])
  const at = { x: 0.08, y: 1.4, z: -0.8 }
  const body = sim.bodies[0]
  const spin = { x: 0, y: Math.SQRT1_2, z: 0, w: Math.SQRT1_2 }
  assert.equal(sim.rotate(spin), false)
  sim.take(0)
  for (let i = 0; i < 40; i++) sim.tick(1 / 60, at)
  assert.equal(sim.rotate(spin), true)
  sim.tick(1 / 60, at)
  assert.ok(body.quaternion.y > 0 && body.quaternion.y < 0.25)
  for (let i = 0; i < 64; i++) sim.tick(1 / 60, at)
  assert.ok(Math.abs(body.quaternion.y - Math.SQRT1_2) < 0.005)
  sim.release()
  assert.equal(sim.rotate(spin), false)
  sim.reset()
  assert.ok(Math.abs(body.quaternion.y) < 0.001)
})
