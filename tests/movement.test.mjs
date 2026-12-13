import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bone, Vector3 } from 'three'
import { solve, footfall } from '../src/people/movement.ts'
test('A two-link limb keeps its segment lengths when reaching, folding and extending', () => {
  const a = new Bone(),
    b = new Bone(),
    c = new Bone()
  a.position.set(0.2, 0.52, -0.02)
  const hint = new Vector3(1, -1, 0)
  for (let i = -40; i < 40; i++) {
    for (const aim of [hint, new Vector3(0, 1, 0), new Vector3(0.63, -0.5, 0.9)]) {
      c.position.copy(a.position).addScaledVector(aim, i / 34)
      solve(a, b, c, hint, 0.285, 0.261)
      assert.ok(
        a.position
          .clone()
          .add(new Vector3(0, -0.285, 0).applyQuaternion(a.quaternion))
          .distanceTo(b.position) < 1e-6,
      )
      assert.ok(
        b.position
          .clone()
          .add(new Vector3(0, -0.261, 0).applyQuaternion(b.quaternion))
          .distanceTo(c.position) < 1e-6,
      )
    }
  }
})
test('A walking visitor has a foot on the floor and does not slide at contact', () => {
  for (let i = 0; i < 600; i++) {
    const s = i / 200
    const a = footfall(s, -1),
      b = footfall(s, 1)
    assert.ok(a.lift === 0 || b.lift === 0)
    if (a.phase < 0.49) assert.ok(Math.abs(a.z - (footfall(s + 0.005, -1).z + 0.005)) < 1e-7)
  }
})
