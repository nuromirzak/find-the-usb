import * as T from 'three'
import type { Halo, Lettering } from './kit'
import { vignette } from './palette'

const side = 2048
const css = (rgb: number) => '#' + rgb.toString(16).padStart(6, '0')
const vec = new T.Vector3()
const euler = new T.Euler()
type Tile = { u: number; v: number; w: number; h: number; sheet: Sheet }
class Sheet {
  canvas = document.createElement('canvas')
  ctx: CanvasRenderingContext2D
  x = 3
  y = 3
  row = 0
  xyz: number[] = []
  uv: number[] = []
  indices: number[] = []
  constructor() {
    this.canvas.width = side
    this.canvas.height = side
    this.ctx = this.canvas.getContext('2d')!
  }
  allocate(sign: Lettering, w: number, h: number): Tile | null {
    if (this.x + w + 4 > side) {
      this.x = 3
      this.y += this.row + 6
      this.row = 0
    }
    if (this.y + h + 4 > side) return null
    const { x, y, ctx } = this
    this.row = Math.max(this.row, h)
    this.x += w + 6
    if (sign.back !== null) {
      ctx.fillStyle = css(sign.back)
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2)
    }
    ctx.save()
    ctx.fillStyle = css(sign.ink)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const size = Math.max(10, Math.round(h * 0.8))
    const font =
      sign.font === 'mono'
        ? '600 ' + size + 'px Menlo,monospace'
        : sign.font === 'italic'
          ? 'italic 600 ' + size + 'px Georgia,serif'
          : (sign.font === 'normal' ? '400 ' : '750 ') + size + 'px DM, Arial, sans-serif'
    ctx.font = font
    ctx.fillText(sign.label, x + w / 2, y + h * 0.51, w * 0.955)
    ctx.restore()
    return { u: x / side, v: 1 - y / side, w: w / side, h: h / side, sheet: this }
  }
  place(sign: Lettering, tile: Tile) {
    const { x, y, z, w, h, yaw, rx } = sign
    const start = this.xyz.length / 3
    euler.set(rx, yaw, 0, 'YXZ')
    for (const j of [0, 1])
      for (const i of [0, 1]) {
        vec.set((i - 0.5) * w, (0.5 - j) * h, 0).applyEuler(euler)
        this.xyz.push(vec.x + x, vec.y + y, vec.z + z)
        this.uv.push(tile.u + tile.w * i, tile.v - tile.h * j)
      }
    this.indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3)
  }
  mesh() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geometry.setIndex(this.indices)
    const map = new T.CanvasTexture(this.canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const material = new T.MeshBasicMaterial({
      map,
      transparent: true,
      alphaTest: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.name = 'Signage'
    return mesh
  }
}
export function signage(labels: Lettering[], scene: T.Scene) {
  if (!labels.length) return
  const tiles = new Map<string, Tile>()
  let sheet = new Sheet()
  const sorted = labels
    .map((sign) => {
      const width = Math.max(96, Math.min(1152, Math.round(Math.max(150 * sign.w, 11 * sign.label.length))))
      const height = Math.max(28, Math.min(512, Math.round((width * sign.h) / sign.w)))
      return { sign, width, height }
    })
    .sort((a, b) => b.height - a.height)
  for (const { sign, width, height } of sorted) {
    const key = [sign.label, width, height, sign.ink, sign.back, sign.font].join('|')
    let tile = tiles.get(key)
    if (!tile) {
      let entry = sheet.allocate(sign, width, height)
      if (!entry) {
        scene.add(sheet.mesh())
        sheet = new Sheet()
        entry = sheet.allocate(sign, width, height)!
      }
      tile = entry
      tiles.set(key, tile)
    }
    tile.sheet.place(sign, tile)
  }
  scene.add(sheet.mesh())
}

export function halos(glows: Halo[], scene: T.Scene) {
  if (!glows.length) return
  const material = new T.MeshBasicMaterial({
    map: vignette(5),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.82,
    toneMapped: false,
  })
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      `
      vec4 mvPosition = modelViewMatrix * instanceMatrix[3];
      float haloSize = instanceMatrix[0][0];
      mvPosition.xy += position.xy*haloSize;
      mvPosition.z += .035;
      gl_Position = projectionMatrix*mvPosition;`,
    )
  }
  const billboards = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, glows.length)
  const color = new T.Color()
  const matrix = new T.Matrix4()
  glows.forEach(({ x, y, z, size, color: tint, opacity }, i) => {
    matrix.makeScale(size, size, size).setPosition(x, y, z)
    billboards.setMatrixAt(i, matrix)
    billboards.setColorAt(i, color.setHex(tint).multiplyScalar(opacity))
  })
  billboards.name = 'Lamp halos'
  billboards.renderOrder = 3
  scene.add(billboards)
}
