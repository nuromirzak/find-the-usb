import * as T from 'three'
import { batch, box, disk, part, shade } from '../objects'
import { resident } from './resident'
import { cast } from './cast'
import { promenade } from './footpath'
import type { Dynamics } from '../game/dynamics'
import type { OfficeAudio } from '../audio'
import type { Point3, CollisionWorld } from '../campus/navigation'
import type { Wardrobe } from './wardrobe'

function umbrella(group: T.Group, tint: number) {
  const handle = part(group)
  disk(handle, 0x8e9096, 0, 0.367, 0, 0.008, 0.808)
  disk(handle, 0x28262c, 0, -0.045, 0, 0.015, 0.189)
  disk(handle, 0x222830, 0, 0.888, 0, 0.011, 0.231)
  const seam = 0x2a2630
  const stock = part(handle)
  // Eight bowed panels with radial seams and scalloped edges.
  const vertices: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const color = new T.Color()
  const steps = 40
  let rim = 0
  for (const [r, y] of [
    [0.011, 0.961],
    [0.21, 0.942],
    [0.413, 0.891],
    [0.563, 0.794],
    [0.629, 0.676],
    [0.631, 0.664],
  ]) {
    for (let i = 0; i < steps; i++) {
      const a = (2 * Math.PI * i) / steps
      const wave = Math.sin((Math.PI * (i % 5)) / 5)
      const radius = r * (1 - 0.064 * wave * wave)
      vertices.push(Math.sin(a) * radius, y + wave * wave * r * 0.047, Math.cos(a) * radius)
      color
        .setHex(rim === 5 ? 0xf6dba2 : tint)
        .multiplyScalar((i % 5 === 0 ? 0.58 : 0.96) * (0.97 + 0.07 * Math.cos(i * 3)))
      colors.push(color.r, color.g, color.b)
      if (!rim) continue
      const k = rim * steps + i,
        j = rim * steps + ((i + 1) % steps)
      indices.push(k - steps, k, j, k - steps, j, j - steps)
    }
    rim++
  }
  const cover = new T.BufferGeometry()
  cover.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  cover.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  cover.setIndex(indices)
  cover.computeVertexNormals()
  const skin = new T.Mesh(
    cover,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.496, side: T.DoubleSide }),
  )
  skin.receiveShadow = skin.castShadow = true
  handle.add(skin)
  for (let k = 0; k < 8; k++) {
    const spoke = part(stock, 0, 0.676, 0, (k * Math.PI) / 4)
    box(spoke, seam, 0, 0, 0.634, 0.013, 0.017, 0.028)
    const metal = box(spoke, seam, 0, 0.064, 0.312, 0.009, 0.009, 0.641)
    metal.rotation.x = 0.203
  }
  batch(stock, new Set())
  handle.rotation.z = 0.108
  handle.rotation.x = -0.197
  return handle
}

const visitors: Wardrobe[] = [
  cast.stroll,
  { ...cast.visitor, activity: 'walk', long: true, top: 0x5f7247 },
  { ...cast.editor, activity: 'walk', long: true, top: 0x91352f },
  { ...cast.copy, activity: 'walk', specs: false, top: 0x34464a },
  { ...cast.host, activity: 'walk', badge: false, top: 0x496791, trim: 0xe8dcc7 },
  { ...cast.speaker, activity: 'walk', badge: false, top: 0x7a4b2a },
  { ...cast.reader, activity: 'walk', top: 0x446451 },
  { ...cast.courier, activity: 'walk', top: 0xdf8644, long: true },
  { ...cast.editor, activity: 'walk', top: 0x655369, headphones: false, long: true, skin: 0 },
  { ...cast.visitor, activity: 'walk', top: 0xb14534, hair: 0x1c1719, cut: 'tail', long: true },
  { ...cast.speaker, activity: 'walk', badge: false, top: 0x42382f, hair: 0x5e301c },
  { ...cast.stroll, top: 0x2b585f, long: true, cut: 'crop', skin: 2 },
]

export function commuters(scene: T.Scene, collision?: CollisionWorld, sim?: Dynamics, audio?: OfficeAudio) {
  const lanes = [promenade(1.27), promenade(2.644)]
  const umbrellas = [0xb43926, 0x1f3f61, 0x457b73, 0xe9ae34, 0x75264b, 0x325088, 0x7d6062]
  const stream = visitors.map((look, i) => {
    const actor = resident(look)
    const { group } = actor
    group.name = 'Pedestrian ' + (i + 1)
    group.visible = false
    const height = 0.936 + 0.114 * (0.5 + 0.5 * Math.sin(i * 5.124))
    group.scale.setScalar(height)
    scene.add(group)
    shade(group, 0, 0.018, 0.008, 1.12, 0.878)
    const lane = lanes[i % 2]
    const dir = i % 2 ? -1 : 1
    const initial = (lane.length * Math.floor(i / 2)) / 6 + (i % 2 ? 65 : 51) + 7 * Math.sin(i * 3.746)
    const shape = { x: 1000, y: -0.04, z: 0, yaw: 0, w: 0.34, d: 0.34, h: 1.78 * height }
    const walk = collision?.roamingBox(shape)
    const touch = sim?.addPanel(shape)
    const move = (x: number, z: number) => {
      walk?.(x, z)
      touch?.(x, z)
    }
    return {
      actor,
      move,
      lastStep: -1,
      amount: 1,
      parked: true,
      elapsed: i * 0.64,
      canopy: umbrella(group, umbrellas[i % umbrellas.length]),
      lane,
      dir,
      initial,
      pace: i % 2 ? 1.176 : 1.312,
      step: i * 0.71,
    }
  })
  let rain = false
  function park() {
    for (const e of stream) {
      e.actor.group.visible = false
      if (!e.parked) e.move(1000, 0)
      e.parked = true
    }
  }
  function configure(enabled: boolean, wet: boolean) {
    rain = wet
    if (!enabled) park()
  }
  function update(dt: number, eye: Point3) {
    let close = false
    for (const entry of stream) {
      const { actor, canopy, lane, dir, initial } = entry
      const { group } = actor
      entry.elapsed += dt
      const before = lane.point(initial + dir * entry.step)
      const dx = eye.x - before.x,
        dz = eye.z - before.z
      const ahead = (dx * Math.sin(before.yaw) + dz * Math.cos(before.yaw)) * dir
      const across = Math.abs(dx * Math.cos(before.yaw) - dz * Math.sin(before.yaw))
      // Give way when the player is in this lane. Keep moving if they are
      // walking behind, or are watching from the upper floor through glass.
      const waiting = !!collision && eye.y < 3 && ahead > 0 && across < 0.701 && ahead < 1.36
      const speed = waiting ? T.MathUtils.smoothstep(ahead, 0.72, 1.35) : 1
      const gap = dx * dx + dz * dz
      if (entry.parked && gap < 0.79 * 0.79 && eye.y < 3 && collision) {
        // A saved position can coincide with a passer on the next visit.
        entry.step += 3.5
        continue
      }
      const oldStep = entry.step
      entry.amount += (speed - entry.amount) * (1 - Math.exp(-dt * 8.7))
      entry.step += dt * entry.pace * Math.min(speed, entry.amount)
      const { x, z, yaw } = lane.point(initial + dir * entry.step)
      const d2 = (x - eye.x) ** 2 + (z - eye.z) ** 2
      if (d2 < 14 * 14) {
        entry.move(x, z)
        entry.parked = false
      } else if (!entry.parked) {
        entry.move(1000, 0)
        entry.parked = true
      }
      group.visible = d2 < 36 * 36
      if (!group.visible) continue
      group.position.set(x, -0.027, z)
      group.rotation.y = yaw + (dir < 0 ? Math.PI : 0)
      if (d2 < 14 * 14 && eye.y < 5.82) close = true
      const distance = entry.step / group.scale.x
      actor.mesh.castShadow = eye.y < 5.82
      const gait = Math.floor(distance / 0.632)
      if (oldStep !== entry.step && d2 < 8 * 8 && entry.lastStep >= 0 && gait !== entry.lastStep) {
        audio?.passer(group.position)
      }
      entry.lastStep = gait
      const gaze = waiting
        ? T.MathUtils.clamp((dx * Math.cos(yaw) - dz * Math.sin(yaw)) * dir, -0.617, 0.617)
        : 0
      actor.animate(entry.elapsed, distance, gaze, 1 - entry.amount, 0, 0.48, entry.amount, rain)
      canopy.visible = rain
      if (rain) actor.grip(canopy.position)
    }
    return close
  }
  return { update, configure, park }
}
