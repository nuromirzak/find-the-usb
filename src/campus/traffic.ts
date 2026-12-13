import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { blueprint } from './kit'
import { plot } from './layout'
import { geometryOf } from './batches'
import { coating } from './palette'
import { saloon, bus } from './outside'
import { streetLights } from './city-lights'
import { boulevard } from './boulevard'
import { lighting } from './skies'
import { outdoorSky } from './skyline'
import { shade } from '../objects'

const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.21 })
const lights = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
// Compress a vehicle into one shell, a pair of lamps and contact shadows.
// Radial fog also covers the loop points at the outermost pavement corners,
// including vehicles entering from the left and right of a wide field of view.
for (const m of [paint, lights]) {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <fog_vertex>',
      `
      #ifdef USE_FOG
        vFogDepth=length(mvPosition.xyz);
      #endif
    `,
    )
  }
}
function vehicle(tone: number, taxi = false, coach = false) {
  const drawing = blueprint(plot('city-car', 'Car', 0, -2, 2, -3, 3), (s) =>
    coach ? bus(s) : saloon(s, tone, taxi),
  )
  const root = new T.Group()
  const cabin: T.BufferGeometry[] = [],
    bulbs: T.BufferGeometry[] = []
  for (const p of drawing.parts) {
    if (p.shape === 'shade') {
      if (!root.children.length) shade(root, p.x, p.y, p.z, p.w, p.d)
      continue
    }
    const { key, rgb } = coating(p)
    const shape = geometryOf(p)
    const geo = shape.index ? shape.toNonIndexed() : shape.clone()
    geo.scale(p.w, p.h, p.d)
    geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(p.rx, p.yaw, p.rz, 'YXZ')))
    geo.translate(p.x, p.y, p.z)
    const count = geo.getAttribute('position').count
    const color = new T.Color(rgb)
    const array = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) color.toArray(array, i * 3)
    geo.setAttribute('color', new T.BufferAttribute(array, 3))
    if (key === 'emitter' || rgb === 0xaa2f23) bulbs.push(geo)
    else cabin.push(geo)
  }
  root.add(new T.Mesh(mergeGeometries(cabin), paint))
  root.add(new T.Mesh(mergeGeometries(bulbs), lights))
  for (const part of [...cabin, ...bulbs]) part.dispose()
  return root
}

export function traffic(scene: T.Scene) {
  const foliage = boulevard(scene)
  const lamps = streetLights(scene)
  const palette = [
    0x483639, 0x526577, 0xf1f2f0, 0xf5b535, 0x2b4746, 0xaba99e, 0xc5c6c8, 0x723b34, 0x253345, 0xf9eee2,
  ]
  const fleet = palette.map((tone, i) => vehicle(tone, i === 2 || i === 9))
  const busIndex = fleet.push(vehicle(0, false, true)) - 1
  const cars: {
    body: T.Group
    alongX: boolean
    start: number
    direction: number
    speed: number
    phase: number
    coach: boolean
  }[] = []
  // The same curve drives a lane. Individual variations stay below 1.6 m
  // so the shortest gap, even around the loop point, is never closed.
  function lane(
    side: 'south' | 'north' | 'overpass',
    sign: number,
    speed: number,
    positions: number[],
    types: number[],
  ) {
    const bridge = side === 'overpass'
    const y = bridge ? 4.742 : -0.18
    const offset = bridge ? 90.711 - sign * 2.12 : (side === 'south' ? 52.5 : -52.5) + sign * 1.425
    for (const [i, start] of positions.entries()) {
      const type = types[i]
      const body = fleet[type].clone()
      body.rotation.y = bridge ? (sign > 0 ? 0 : Math.PI) : (sign * Math.PI) / 2
      body.position.set(bridge ? offset : start, y, bridge ? start : offset)
      if (type === 4 || type === 6) body.scale.set(1.036, 1.097, 1.073)
      else if (type === 5 || type === 7) body.scale.set(0.973, 0.962, 0.914)
      scene.add(body)
      cars.push({
        body,
        alongX: !bridge,
        start,
        direction: sign,
        speed,
        phase: i * 2.391,
        coach: type === busIndex,
      })
    }
  }
  lane('south', 1, 7.284, [-104, -63, -24, 34, 47], [0, 1, 2, 3, 4])
  lane('south', -1, 6.453, [-82, -41, -9, 29, 75], [5, 6, 7, busIndex, 9])
  lane('north', 1, 5.583, [-94, -21, 34], [9, 4, 7])
  lane('north', -1, 6.712, [-63, 12, 88], [1, 6, 8])
  lane('overpass', 1, 10.351, [-77, -7, 39, 84], [6, 7, 8, 0])
  lane('overpass', -1, 11.486, [-36, 12, 73], [2, 1, 5])
  const exposure = { day: 0xffffff, sunset: 0xf0d6ae, rain: 0x9dabbd, night: 0x52627d }
  const other = new T.Color()
  let clock = 0
  function tick(dt: number, eye: T.Vector3) {
    const sky = outdoorSky.get(scene) ?? lighting('day', 0)
    foliage(dt, eye, sky)
    lamps.start(dt, eye, sky)
    paint.color.set(exposure[sky.from]).lerp(other.set(exposure[sky.to]), sky.alpha)
    const range = scene.fog instanceof T.Fog ? scene.fog.far : 65
    clock += dt * (sky.from === 'rain' ? 0.747 : 1)
    for (const { body, alongX, start, direction, speed, phase, coach } of cars) {
      const run =
        clock * speed +
        1.932 * Math.sin(clock * 0.541 + speed) -
        1.932 * Math.sin(speed) +
        0.783 * (Math.sin(clock * 0.81 + phase) - Math.sin(phase))
      const half = alongX ? 139 : 116
      const p = T.MathUtils.euclideanModulo(start + direction * run + half, 2 * half) - half
      if (alongX) body.position.x = p
      else body.position.z = p
      const distance = body.position.distanceToSquared(eye)
      body.visible = distance < (range + (coach ? 5.5 : 2.5)) ** 2
      if (distance < 45 * 45) lamps.headlights(body.position, body.rotation.y, coach, distance)
    }
    lamps.finish()
  }
  return tick
}
