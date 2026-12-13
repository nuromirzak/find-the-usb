import * as T from 'three'

const down = new T.Vector3(0, -1, 0)
const direction = new T.Vector3()
const offset = new T.Vector3()
const bend = new T.Vector3()
const temp = new T.Vector3()

// Solve an arm or leg against the position of a hand or a planted heel.
// All three joints are siblings and share the same parent coordinate system.
export function solve(root: T.Bone, mid: T.Bone, tip: T.Bone, hint: T.Vector3, a: number, b: number) {
  direction.subVectors(tip.position, root.position)
  const length = T.MathUtils.clamp(direction.length(), Math.abs(a - b) + 0.00001, a + b - 0.00001)
  if (direction.lengthSq() < 0.000001) direction.copy(down)
  direction.normalize()
  const along = (length * length + a * a - b * b) / (2 * length)
  const away = Math.sqrt(Math.max(0, a * a - along * along))
  bend.copy(hint).addScaledVector(direction, -hint.dot(direction))
  if (bend.lengthSq() < 0.000001) {
    temp.set(Math.abs(direction.x) < 0.75 ? 1 : 0, 0, Math.abs(direction.x) < 0.75 ? 0 : 1)
    bend.crossVectors(direction, temp)
  }
  bend.normalize()
  mid.position.copy(root.position).addScaledVector(direction, along).addScaledVector(bend, away)
  tip.position.copy(root.position).addScaledVector(direction, length)
  root.quaternion.setFromUnitVectors(down, offset.subVectors(mid.position, root.position).normalize())
  mid.quaternion.setFromUnitVectors(down, offset.subVectors(tip.position, mid.position).normalize())
}

export function footfall(distance: number, side: number, length = 0.632) {
  const phase = (((distance / (length * 2) + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1
  // During stance, travel cancels the pelvis exactly. During the return
  // phase the leading foot accelerates and then settles heel-first.
  const swing = Math.max(0, phase * 2 - 1)
  const wave = Math.sin(Math.PI * swing)
  const z =
    phase < 0.5 ? (0.5 - phase * 2) * length : (-0.5 - swing + 2 * swing * swing * (3 - 2 * swing)) * length
  return { z, lift: 0.129 * wave * wave, pitch: 0.66 * wave * (1 - 1.49 * swing), phase }
}
