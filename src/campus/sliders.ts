import * as T from 'three'
import { box, steel, batch } from '../objects'
import type { CollisionWorld, Point3 } from './navigation'
import type { Doorway, Drawing } from './kit'
import type { Dynamics } from '../game/dynamics'
import { glazing, ceilingPlan } from './specular'
import { SlidingPane } from './motion'

function glassPanel(drawings: Drawing[]) {
  const mat = new T.MeshStandardMaterial({
    color: 0x95bfcb,
    transparent: true,
    opacity: 0.192,
    metalness: 0.34,
    roughness: 0.16,
    depthWrite: false,
    envMapIntensity: 1.84,
  })
  return glazing(mat, ceilingPlan(drawings), { value: 1 }, 0.42)
}
function leaf(d: Doorway, glass: T.Material, frost: T.Material) {
  const group = new T.Group()
  const { w, h, side } = d
  const dark = 0x22282c
  const pane = box(group, glass, 0, h * 0.5 + 0.01, 0, w - 0.034, h - 0.062, 0.022)
  pane.castShadow = pane.receiveShadow = false
  box(group, dark, 0, h - 0.04, 0, w, 0.079, 0.062)
  box(group, steel, 0, 0.049, 0, w, 0.061, 0.056)
  box(group, dark, 0, 0.021, 0, w, 0.015, 0.06)
  for (const sign of [-1, 1]) {
    box(group, dark, sign * (w * 0.5 - 0.014), h * 0.5, 0, 0.028, h - 0.036, 0.046)
    box(group, d.tint, sign * (w * 0.5 - 0.014), 1.18, 0, 0.03, 0.236, 0.048)
    box(group, steel, sign * (w * 0.5 - 0.076), 0.049, 0.029 * sign, 0.021, 0.021, 0.002)
    // Satin privacy film and a fine registration stripe.
    box(group, frost, 0, 1.359, 0.012 * sign, w - 0.058, 0.152, 0.001)
    box(group, frost, 0, 1.464, 0.012 * sign, w - 0.058, 0.011, 0.001)
    for (let i = -2; i <= 2; i++)
      box(
        group,
        i === 2 ? d.tint : 0xfaf4e6,
        i * 0.098,
        1.357,
        0.016 * sign,
        0.045,
        0.045,
        0.003,
      ).rotation.z = Math.PI / 4
    for (let i = 0; i < 2; i++) {
      const x = -side * (w * 0.5 - 0.151 - i * 0.077)
      for (const dir of [-1, 1])
        box(group, 0x253338, x, 1.08 + dir * 0.032, 0.016 * sign, 0.016, 0.094, 0.003).rotation.z =
          side * dir * 0.78
    }
  }
  group.position.set(d.x, d.y, d.z)
  group.rotation.y = d.yaw
  batch(group, new Set())
  return group
}
export function sliders(
  scene: T.Scene,
  drawings: Drawing[],
  world?: CollisionWorld,
  sim?: Dynamics,
  sound?: (p: Point3, opening: boolean) => void,
) {
  const glass = glassPanel(drawings)
  const frost = new T.MeshStandardMaterial({
    color: 0xd8e6e5,
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
    roughness: 0.68,
  })
  const gates = drawings
    .flatMap((d) => d.doors)
    .map((d) => {
      const panel = leaf(d, glass, frost)
      scene.add(panel)
      return { panel, motor: new SlidingPane(d, world, sim) }
    })
  function update(dt: number, p: Point3, reset = false) {
    let dirty = reset
    for (const { panel, motor } of gates) {
      const dx = motor.gate.x - p.x,
        dz = motor.gate.z - p.z
      panel.visible = dx * dx + dz * dz < 41 * 41
      if (reset) motor.reset(p)
      else if (!motor.advance(dt, p, sound)) continue
      panel.position.x = motor.x
      panel.position.z = motor.z
      dirty = true
    }
    return dirty
  }
  return { update, reset: (p: Point3) => update(0, p, true) }
}
