import assert from 'node:assert/strict'
import test from 'node:test'
import { seats } from '../src/game/seats.ts'
import { targetSeat } from '../src/game/seated.ts'
import { rise } from '../src/campus/kit.ts'
import { pilot } from './pilot.mjs'

const plan = pilot()

test('Seat positions match the furniture surfaces and leave room for the camera', () => {
  const parts = plan.grid.drawings.flatMap((d) => d.parts)
  for (const seat of seats) {
    const supported = parts.some(
      (p) =>
        Math.hypot(p.x - seat.x, p.z - seat.z) < 0.005 &&
        Math.abs(p.y + p.h / 2 - seat.y) < 0.003 &&
        p.w > 0.35 &&
        p.d > 0.12,
    )
    assert.ok(supported, seat.name + ' has no seat surface')
    assert.ok(plan.grid.world.free(seat.x, seat.y + 0.6, seat.z, 0.12, 0.4), seat.name + ' has no headroom')
  }
})

// Each destination is a standing position in the aisle. The indoor route
// planner stops at reception, so the two pavement routes continue on foot.
const aisles = {
  'Cinema row F': [[19.8, 18.7]],
  'Café banquette': [[27.8, 0.5]],
  'Games Room sofa': [[36.6, -6.5]],
  'Amphitheatre front row': [[44.4, -30.7]],
  'Red Lounge steps': [[-46.2, -0.7]],
  'Library alcove': [[-21.4, -33.3]],
  'Commons pouf': [[24.2, -26.1]],
  'Design Studio sofa': [[38.8, 2.9]],
  'Canopy window table': [[-22, 30.9]],
  'Stair Hall ottoman': [[-3.8, 2.5]],
  'Entrance bench': [
    [0, 33.3],
    [0, 39.51],
    [9.6, 39.51],
    [10.09, 40.01],
    [9.85, 41.15],
  ],
  'Mountain view bench': [
    [0, 33.3],
    [0, 39.51],
    [-58.82, 39.51],
    [-58.82, 26.48],
    [-60.25, 27.65],
  ],
}

test('Every seat can be reached from the Demo Room and selected from the aisle', () => {
  for (const seat of seats) {
    plan.reset()
    const [[x, z], ...pavement] = aisles[seat.name]
    const focus = { x: seat.x, y: seat.y + 0.08, z: seat.z }
    plan.follow({ view: { x, z, y: seat.y >= rise ? rise : 0, focus } })
    for (const [x, z] of pavement) {
      plan.go({ x, z })
      assert.ok(Math.hypot(x - plan.player.x, z - plan.player.z) < 0.12, seat.name)
    }
    plan.face(focus)
    const gap = Math.hypot(seat.x - plan.player.x, seat.z - plan.player.z)
    assert.ok(gap >= 0.6 && gap <= 1.25, seat.name)
    assert.equal(targetSeat(seats, plan.player, plan.player.world), seat, seat.name)
  }
})
