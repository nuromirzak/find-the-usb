import test from 'node:test'
import assert from 'node:assert/strict'
import { Seating } from '../src/game/seated.ts'
const seat = { x: 3, y: 0.48, z: -1, yaw: -Math.PI + 0.15, name: 'Reading nook' }
function actor() {
  return { x: 2, z: 0, eye: 1.62, yaw: Math.PI - 0.15, pitch: -0.7, grounded: true, onStairs: false }
}
test('Sitting eases into the short turn and leaves the standing collision anchor in place', () => {
  const a = actor()
  const state = new Seating()
  assert.ok(state.sit(seat, a))
  state.step(0.17, a)
  const view = state.view(a)
  assert.ok(view.x > 2 && view.x < 3)
  assert.ok(view.eye < 1.62 && view.eye > 1.26)
  for (let i = 0; i < 6; i++) state.step(0.1, a)
  assert.equal(a.x, 2)
  assert.ok(Math.abs(a.yaw - Math.PI - 0.15) < 0.001)
  assert.equal(state.view(a).x, seat.x)
  assert.equal(state.view(a).eye, seat.y + 0.78)
  a.yaw += 1.7
  state.step(0.1, a)
  assert.equal(state.view(a).yaw, a.yaw)
  state.stand()
  for (let i = 0; i < 6; i++) state.step(0.1, a)
  assert.equal(state.active, false)
  assert.equal(state.view(a), a)
})
test('Changing your mind mid-action cannot leave the camera at the wrong height', () => {
  const a = actor()
  const s = new Seating()
  assert.equal(s.sit(seat, { ...a, grounded: false }), false)
  assert.equal(s.sit(seat, { ...a, onStairs: true }), false)
  assert.ok(s.sit(seat, a))
  s.step(0.1, a)
  s.stand()
  s.step(0.4, a)
  assert.equal(s.active, false)
  assert.equal(s.view(a).eye, 1.62)
  assert.ok(s.sit(seat, a))
  s.step(0.25, a)
  s.reset()
  assert.equal(s.active, false)
})
