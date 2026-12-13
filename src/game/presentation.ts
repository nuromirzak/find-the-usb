import * as T from 'three'
import { part, box, disk, cord, print, target, shade, steel, silver, batch } from '../objects'
import { displays, keyboard } from '../propArt'
import { painted } from '../materials'
import { laptop, tv } from '../campus/districts'
import { rise } from '../campus/kit'

const tabletop = 0.755
const graphite = 0x232932
const yellow = 0xffcb2d
const ink = 0x11171f
const halfPi = Math.PI / 2

export function usbModel(parent: T.Object3D) {
  const drive = part(parent)
  const shadow = shade(drive, 0, 0.0008, 0, 0.196, 0.092)
  box(drive, steel, 0.042, 0.009, 0, 0.03, 0.014, 0.033, 0.001)
  box(drive, ink, 0.0571, 0.009, 0, 0.001, 0.009, 0.028)
  for (const z of [-0.008, 0.008]) box(drive, ink, 0.046, 0.016, z, 0.007, 0.001, 0.006)
  box(drive, ink, -0.012, 0.01, 0, 0.084, 0.019, 0.041, 0.005)
  box(drive, yellow, -0.013, 0.012, 0, 0.08, 0.02, 0.042, 0.006)
  disk(drive, ink, -0.042, 0.022, 0, 0.004, 0.001)
  const chip = painted(256, 128, (c) => {
    c.fillStyle = '#ffcc2d'
    c.fillRect(0, 0, 256, 128)
    c.fillStyle = '#18202a'
    c.font = '900 83px Arial'
    c.fillText('USB', 36, 94)
  })
  print(drive, chip, -0.006, 0.0224, 0, 0.049, 0.024, true)
  cord(
    drive,
    0xe96324,
    0.0024,
    [-0.044, 0.023, 0],
    [-0.063, 0.01, 0.017],
    [-0.093, 0.004, 0.012],
    [-0.108, 0.004, -0.01],
    [-0.094, 0.004, -0.023],
    [-0.071, 0.006, -0.019],
    [-0.049, 0.016, -0.007],
  )
  target(drive, -0.006, 0.026, 0, 0.205, 0.082, 0.14)
  return { drive, shadow }
}

type Screens = ReturnType<typeof displays>

function television(root: T.Group, screens: Screens) {
  const tv = part(root, 0, 1.71, -3.265)
  shade(tv, 0, 0, -0.057, 3.35, 2.2).rotation.x = 0
  box(tv, ink, 0, 0, -0.036, 1.22, 0.54, 0.04)
  box(tv, graphite, 0, 0, 0, 2.106, 1.205, 0.059, 0.017)
  box(tv, 0x0a1014, 0, 0, 0.027, 2.088, 1.186, 0.011, 0.004)
  print(tv, screens.tv, 0, 0.005, 0.033, 2.055, 1.156, false, true)
  box(tv, graphite, 0, -0.605, 0, 0.154, 0.024, 0.055, 0.005)
  box(tv, new T.MeshBasicMaterial({ color: 0x95ffcd }), 0.063, -0.608, 0.028, 0.008, 0.003, 0.002)
  box(tv, 0x161b20, 0, -0.729, -0.007, 0.934, 0.071, 0.076, 0.017)
  for (let i = 0; i < 51; i++) box(tv, 0x30373c, (i - 25) * 0.017, -0.729, 0.031, 0.009, 0.046, 0.003)
  box(tv, graphite, 0, -0.662, -0.031, 0.031, 0.094, 0.018)
}

function notebook(root: T.Group, screens: Screens) {
  const pc = part(root, 0, tabletop, 1.27, -0.032)
  shade(pc, 0, 0.001, 0, 0.648, 0.451)
  box(pc, ink, 0, 0.003, 0, 0.366, 0.006, 0.246, 0.003)
  box(pc, silver, 0, 0.011, 0, 0.388, 0.015, 0.266, 0.006)
  box(pc, graphite, 0, 0.018, -0.041, 0.331, 0.003, 0.129, 0.001)
  print(pc, keyboard(), 0, 0.0197, -0.041, 0.33, 0.127, true)
  box(pc, 0x737b81, 0, 0.0185, 0.076, 0.138, 0.001, 0.088, 0.0004)
  box(pc, silver, 0, 0.0192, 0.076, 0.135, 0.001, 0.085, 0.0004)
  box(pc, 0x555e63, 0, 0.013, 0.133, 0.058, 0.004, 0.003, 0.001)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++)
      box(pc, 0x878c91, side * (0.17 + i * 0.0019), 0.0187, -0.04, 0.001, 0.0007, 0.119)
    for (const z of [-0.08, -0.047]) box(pc, ink, side * 0.194, 0.012, z, 0.002, 0.005, 0.018, 0.0008)
  }
  box(pc, ink, -0.194, 0.011, -0.08, 0.002, 0.014, 0.036, 0.001)
  disk(pc, ink, 0, 0.019, -0.122, 0.009, 0.341).rotation.z = halfPi
  const lid = part(pc, 0, 0.019, -0.123)
  lid.rotation.x = -0.33
  box(lid, silver, 0, 0.118, 0, 0.387, 0.235, 0.009, 0.004)
  box(lid, ink, 0, 0.119, 0.004, 0.382, 0.231, 0.004, 0.002)
  disk(lid, 0x29303d, 0, 0.231, 0.006, 0.002, 0.001).rotation.x = halfPi
  print(lid, screens.computer, 0, 0.121, 0.0063, 0.369, 0.2076, false, true)
  target(pc, 0, 0.115, 0, 0.39, 0.218, 0.277)
  return pc
}

export function presentation(scene: T.Scene) {
  const root = part(scene, 0, rise, 32.5)
  const screens = displays()
  const pc = notebook(root, screens)
  television(root, screens)
  batch(root, new Set([pc]))
  const aim = target(root, laptop.x, laptop.y - rise, laptop.z - 32.5, 0.47, 0.31, 0.32)
  const goal = new T.Vector3(tv.x, tv.y, tv.z)
  const view = new T.Vector3()
  const plugPos = new T.Vector3()
  function update(eye: T.Vector3) {
    root.visible = Math.abs(eye.x) < 28 && eye.z > 5
    if (root.visible) screens.tick()
  }
  function insert(drive: T.Group, elapsed: number) {
    const amount = T.MathUtils.smootherstep(elapsed, 0, 0.88)
    const alignment = T.MathUtils.smoothstep(amount, 0, 0.7)
    const push = T.MathUtils.smoothstep(amount, 0.71, 1)
    plugPos.set(
      -0.39 + 0.12 * alignment + 0.035 * push,
      0.001 + 0.26 * (1 - alignment),
      -0.08 + 0.236 * (1 - alignment),
    )
    pc.localToWorld(plugPos)
    drive.position.copy(plugPos)
    drive.rotation.set((alignment - 1) * 0.38, pc.rotation.y + 0.6 * (1 - alignment), (1 - alignment) * 0.2)
  }
  function slideView(camera: T.PerspectiveCamera, summary = false) {
    const width = summary ? 3.6 : 2.52
    camera.fov = T.MathUtils.clamp(
      T.MathUtils.radToDeg(2 * Math.atan(Math.max(1.4, width / camera.aspect) / 3.8)),
      38,
      91,
    )
    camera.position.copy(goal).add(view.set(summary ? -1.02 : 0, 0.019, 1.9))
    camera.lookAt(summary ? view.copy(goal).add(new T.Vector3(-0.79, 0, 0)) : goal)
    camera.updateProjectionMatrix()
  }
  return { root, aim, update, reset: screens.reset, finish: screens.finish, slideView, insert }
}
