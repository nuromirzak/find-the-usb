import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { type Drawing, type Part, rise } from './kit'
import { halfWidth, halfDepth } from './layout'
import { ceilingPlan } from './specular'
import { Palette, coating, type Paint } from './palette'
import { sunDepth } from './sun'
import { lightField } from './lightmap'
import { signage, halos } from './signs'

const matrix = new T.Matrix4()
const euler = new T.Euler()
const scale = new T.Vector3()
const color = new T.Color()
const geometries = new Map<string, T.BufferGeometry>()
function leaf() {
  const g = new T.BufferGeometry()
  const xyz: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= 4; i++) {
    const t = i / 4
    const dx = Math.sin(t * Math.PI) * 0.49 + 0.01
    const dz = 0.25 - t * t * 0.85
    xyz.push(-dx, t - 0.5, dz - 0.16, 0, t - 0.5, dz, dx, t - 0.5, dz - 0.16)
    uv.push(0, t, 0.5, t, 1, t)
    if (i === 4) continue
    for (let j = 0; j < 2; j++) {
      const a = 3 * i + j
      idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3)
    }
  }
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
export function geometryOf(p: Part) {
  const segments = p.w < 0.07 ? 8 : p.w < 0.26 ? 12 : 24
  const ratio = Math.round(p.ratio * 10) / 10
  const key = p.shape === 'cyl' ? 'cyl' + segments + '-' + ratio : p.shape
  const existing = geometries.get(key)
  if (existing) return existing
  let g: T.BufferGeometry
  switch (p.shape) {
    case 'box':
      g = new T.BoxGeometry(1, 1, 1)
      break
    case 'shade':
      g = new T.PlaneGeometry(1, 1)
      break
    case 'leaf':
      g = leaf()
      break
    case 'prism': {
      const face = new T.Shape()
      face.moveTo(-0.5, -0.5)
      face.lineTo(0.5, -0.5)
      face.lineTo(0, 0.5)
      face.closePath()
      g = new T.ExtrudeGeometry(face, { depth: 1, bevelEnabled: false })
      g.translate(0, 0, -0.5)
      break
    }
    case 'hex':
      g = new T.CylinderGeometry(0.5, 0.5, 1, 6)
      break
    case 'oval':
      g = new T.SphereGeometry(0.5, 12, 8)
      break
    case 'soft':
      g = new RoundedBoxGeometry(1, 1, 1, 1, 0.105)
      break
    case 'cyl':
      g = new T.CylinderGeometry(0.5 * ratio, 0.5, 1, segments)
      break
  }
  g.name = key
  geometries.set(key, g)
  return g
}
type Cell = {
  sphere: T.Sphere
  maxDistance: number
  level: number
  on: boolean
  first: number
  end: number
  indices: number[]
}
type Bucket = { geometry: T.BufferGeometry; finish: Paint; parts: Part[]; shadow: boolean; double: boolean }
type Batch = { mesh: T.InstancedMesh; cells: Cell[]; matrices: Float32Array; colors: Float32Array }

// Place sorted blocks of transforms into instanced buffers. A wall, a plant or
// an entire set of conference chairs all cost a single draw per mesh finish.
function batch({ geometry, finish, parts, shadow, double }: Bucket, palette: Palette, scene: T.Scene): Batch {
  let material = palette.material(finish)
  if (double) {
    material = material.clone()
    material.side = T.DoubleSide
  }
  const mesh = new T.InstancedMesh(geometry, material, parts.length)
  mesh.name = finish + '/' + geometry.name
  mesh.castShadow = shadow
  mesh.receiveShadow = !material.transparent && finish !== 'emitter'
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = false
  if (finish === 'shadow') mesh.renderOrder = -2
  if (finish === 'glass') mesh.renderOrder = 1
  const cells = new Map<string, Cell>()
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    const large = Math.max(p.w, p.h, p.d) > 8
    const exterior = Math.abs(p.x) > halfWidth - 0.17 || Math.abs(p.z) > halfDepth - 0.17
    const level =
      large || exterior || (p.y - p.h * 0.5 < rise && p.y + p.h * 0.5 > rise + 0.1) ? -1 : p.y >= rise ? 1 : 0
    const x = Math.floor(p.x / 5) * 5 + 2.5,
      z = Math.floor(p.z / 5) * 5 + 2.5
    const fine = Math.max(p.w, p.h, p.d) < 0.115
    const maxDistance = large ? 110 : Math.min(p.distance + 6, fine ? 18 : 48)
    const name = [level, x, z, maxDistance].join('/')
    let cell = cells.get(name)
    if (!cell) {
      cell = {
        sphere: new T.Sphere(new T.Vector3(x, p.y, z), 0),
        maxDistance,
        level,
        on: false,
        first: 0,
        end: 0,
        indices: [],
      }
      cells.set(name, cell)
    }
    cell.sphere.radius = Math.max(
      cell.sphere.radius,
      Math.hypot(p.x - x, p.y - cell.sphere.center.y, p.z - z) + Math.hypot(p.w, p.h, p.d) * 0.5,
    )
    cell.indices.push(i)
  }
  const matrices = new Float32Array(parts.length * 16)
  const colors = new Float32Array(parts.length * 3)
  let n = 0
  for (const cell of cells.values()) {
    cell.first = n
    for (const i of cell.indices) {
      const p = parts[i]
      euler.set(p.rx, p.yaw, p.rz, 'YXZ')
      const { rgb, alpha } = coating(p)
      if (finish === 'shadow') {
        scale.set(p.w, p.d, 1)
        color.setRGB(alpha, alpha, alpha)
      } else {
        scale.set(p.w, p.h, p.d)
        color.setHex(rgb)
      }
      matrix.makeRotationFromEuler(euler).scale(scale).setPosition(p.x, p.y, p.z)
      matrix.toArray(matrices, n * 16)
      color.toArray(colors, n * 3)
      n++
    }
    cell.end = n
    cell.indices.length = 0
  }
  mesh.setColorAt(0, color)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.instanceColor!.setUsage(T.DynamicDrawUsage)
  mesh.visible = false
  scene.add(mesh)
  return { mesh, cells: [...cells.values()], matrices, colors }
}

function upload(attr: T.InstancedBufferAttribute, count: number) {
  attr.clearUpdateRanges()
  attr.addUpdateRange(0, count * attr.itemSize)
  attr.needsUpdate = true
}
function compact(batch: Batch) {
  const { mesh, cells, matrices, colors } = batch
  let n = 0
  const dst = mesh.instanceMatrix.array
  const shades = mesh.instanceColor!.array
  for (const { first, end, on } of cells) {
    if (!on) continue
    dst.set(matrices.subarray(first * 16, end * 16), n * 16)
    shades.set(colors.subarray(first * 3, end * 3), n * 3)
    n += end - first
  }
  mesh.count = n
  mesh.visible = n > 0
  if (!n) return
  upload(mesh.instanceMatrix, n)
  upload(mesh.instanceColor!, n)
}

export function buildCampus(scene: T.Scene, drawings: Drawing[]) {
  const palette = new Palette(lightField(drawings), ceilingPlan(drawings), sunDepth(drawings))
  const buckets = new Map<string, Bucket>()
  for (const drawing of drawings) {
    for (const p of drawing.parts) {
      const geometry = geometryOf(p)
      const finish = coating(p).key
      const height = p.y - (p.y >= rise - 0.14 ? rise : 0)
      // Exclude ceiling services and slabs from the room-scale shadow camera.
      const shadow =
        height > 0.035 && height < 4.14 && finish !== 'shadow' && finish !== 'glass' && finish !== 'emitter'
      const double = p.shape === 'leaf'
      const k = finish + '/' + geometry.name + (shadow ? '/s' : '')
      let bucket = buckets.get(k)
      if (!bucket) {
        bucket = { geometry, finish, parts: [], shadow, double }
        buckets.set(k, bucket)
      }
      bucket.parts.push(p)
    }
  }
  const batches = [...buckets.values()].map((b) => batch(b, palette, scene))
  signage(
    drawings.flatMap((d) => d.labels),
    scene,
  )
  halos(
    drawings.flatMap((d) => d.glows),
    scene,
  )
  const lastPosition = new T.Vector3(1e3, 1e3, 1e3)
  const lastQuat = new T.Quaternion()
  const cullCamera = new T.PerspectiveCamera()
  const view = new T.Frustum()
  const pv = new T.Matrix4()
  let lastAspect = 0,
    lastFov = 0,
    lastRange = 0
  function update(camera: T.PerspectiveCamera, range = 46, force = false) {
    const eye = camera.position
    if (
      !force &&
      lastPosition.distanceToSquared(eye) < 0.25 &&
      lastQuat.angleTo(camera.quaternion) < 0.105 &&
      camera.aspect === lastAspect &&
      camera.fov === lastFov &&
      range === lastRange
    )
      return
    lastQuat.copy(camera.quaternion)
    lastPosition.copy(eye)
    lastAspect = camera.aspect
    lastFov = camera.fov
    lastRange = range
    cullCamera.position.copy(eye)
    cullCamera.quaternion.copy(camera.quaternion)
    cullCamera.fov = camera.fov + 16
    cullCamera.aspect = camera.aspect
    cullCamera.far = range
    cullCamera.updateProjectionMatrix()
    cullCamera.updateMatrixWorld()
    view.setFromProjectionMatrix(
      pv.multiplyMatrices(cullCamera.projectionMatrix, cullCamera.matrixWorldInverse),
    )
    const level = eye.y > rise ? 1 : 0
    const nearVoid =
      (Math.abs(eye.x) < 19 && Math.abs(eye.z - 14) < 24) ||
      (Math.abs(Math.abs(eye.x) - 32) < 12 && Math.abs(eye.z + 4) < 18)
    for (const batch of batches) {
      let change = false
      for (const cell of batch.cells) {
        const d = eye.distanceTo(cell.sphere.center) - cell.sphere.radius
        const floor = cell.level === -1 || cell.level === level || nearVoid || d < 9
        const on =
          floor && d < Math.min(range, cell.maxDistance) && (d < 11 || view.intersectsSphere(cell.sphere))
        if (cell.on !== on) {
          cell.on = on
          change = true
        }
      }
      if (change) compact(batch)
    }
  }
  return { palette, update, ready: palette.ready(), count: batches.length }
}
