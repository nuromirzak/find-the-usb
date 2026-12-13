import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { contactShadow } from './materials'

type Surface = number | T.Material
type Point = [number, number, number]

const dark = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
const finishes = new Map<number, T.MeshStandardMaterial>()
const shadow = contactShadow()
export const steel = new T.MeshStandardMaterial({ color: 0xc4c9cb, roughness: 0.36, metalness: 0.68 })
export const silver = new T.MeshStandardMaterial({ color: 0xb1b7bc, roughness: 0.46, metalness: 0.38 })

export function part(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const node = new T.Group()
  parent.add(node)
  node.position.set(x, y, z)
  node.rotation.y = yaw
  return node
}

function paint(surface: Surface) {
  if (typeof surface !== 'number') return surface
  if (!finishes.has(surface))
    finishes.set(surface, new T.MeshStandardMaterial({ color: surface, roughness: 0.65 }))
  return finishes.get(surface)!
}

function solid(
  parent: T.Object3D,
  shape: T.BufferGeometry,
  finish: Surface,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new T.Mesh(shape, paint(finish))
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow =
    !mesh.material.transparent && mesh.material instanceof T.MeshStandardMaterial
  parent.add(mesh)
  return mesh
}

export function box(
  parent: T.Object3D,
  surface: Surface,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return solid(
    parent,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    surface,
    x,
    y,
    z,
  )
}

export function target(parent: T.Object3D, x: number, y: number, z: number, w: number, h: number, d: number) {
  return box(parent, dark, x, y, z, w, h, d)
}

export function disk(
  parent: T.Object3D,
  surface: Surface,
  x: number,
  y: number,
  z: number,
  radius: number,
  h: number,
  bottom = radius,
) {
  return solid(parent, new T.CylinderGeometry(radius, bottom, h, radius < 0.02 ? 12 : 28), surface, x, y, z)
}

export function hoop(
  parent: T.Object3D,
  surface: Surface,
  x: number,
  y: number,
  z: number,
  r: number,
  tube: number,
) {
  const ring = solid(parent, new T.TorusGeometry(r, tube, 6, 32), surface, x, y, z)
  ring.rotation.x = Math.PI / 2
  return ring
}

export function cord(parent: T.Object3D, surface: Surface, r: number, ...points: Point[]) {
  const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  return solid(parent, new T.TubeGeometry(path, points.length * 4, r, 6), surface, 0, 0, 0)
}

export function print(
  parent: T.Object3D,
  map: T.Texture,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  top = false,
  screen = false,
) {
  const ink = screen
    ? new T.MeshBasicMaterial({ map, toneMapped: false })
    : new T.MeshStandardMaterial({ map, roughness: 0.87 })
  const page = solid(parent, new T.PlaneGeometry(w, h), ink, x, y, z)
  page.castShadow = false
  if (top) page.rotation.x = -Math.PI / 2
  return page
}

export function shade(parent: T.Object3D, x: number, y: number, z: number, w: number, d: number) {
  const mesh = solid(parent, new T.PlaneGeometry(w, d), shadow, x, y, z)
  mesh.rotation.x = -Math.PI / 2
  mesh.raycast = () => {}
  return mesh
}

// Merge small fasteners, keys, seams, etc. within each *rigid* reference frame.
// Separate frames keep the original interaction targets and animation pivots.
export function batch(root: T.Group, frames: Set<T.Object3D>) {
  root.updateMatrixWorld(true)
  function combine(frame: T.Object3D) {
    const inverse = frame.matrixWorld.clone().invert()
    const batches = new Map<T.Material, T.BufferGeometry[]>()
    const parts: T.Mesh[] = []
    const visit = (node: T.Object3D) => {
      if (node !== frame && frames.has(node)) {
        combine(node)
        return
      }
      if (
        node instanceof T.Mesh &&
        node.material instanceof T.MeshStandardMaterial &&
        !node.material.map &&
        !node.material.transparent
      )
        parts.push(node)
      node.children.forEach(visit)
    }
    visit(frame)
    for (const mesh of parts) {
      const mat = mesh.material as T.MeshStandardMaterial
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld))
      const n = g.getAttribute('position').count
      const colors = new Float32Array(3 * n)
      for (let i = 0; i < n; i++) mat.color.toArray(colors, i * 3)
      g.setAttribute('color', new T.BufferAttribute(colors, 3))
      const key = mat.metalness ? mat : paint(0xffffff)
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key)!.push(g)
      mesh.removeFromParent()
    }
    batches.forEach((geometries, mat) => {
      const material = mat.clone() as T.MeshStandardMaterial
      material.color.set(0xffffff)
      material.vertexColors = true
      solid(frame, mergeGeometries(geometries), material, 0, 0, 0)
    })
  }
  combine(root)
}
