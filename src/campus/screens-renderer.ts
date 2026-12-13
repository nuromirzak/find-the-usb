import * as T from 'three'
import type { Drawing, Part } from './kit.ts'
import { displays, type Display, type Page } from './screens.ts'
import { paintPage } from './screens-art.ts'

type Tile = { x: number; y: number; w: number; h: number }

// A two-cell reservation keeps wide marker boards readable when approached
// from the ends of a meeting table. All repeated desktops reuse one tile.
function atlas(faces: Display[]) {
  const columns = 4,
    cellWidth = 496,
    cellHeight = 288,
    gap = 6
  const tiles = new Map<Page, Tile>()
  const ratioOf = (p: Display) => p.part.w / p.part.h
  // Six different handwritten notes fit at quarter width, without adding a row.
  const span = (p: Display) => (p.part.w < 0.1 ? 0.25 : ratioOf(p) > 2.55 ? 2 : 1)
  const ordered = [...faces].sort((a, b) => span(b) - span(a))
  let count = 0
  for (const item of ordered) {
    if (tiles.has(item.page)) continue
    const cell = span(item)
    tiles.set(item.page, {
      x: cellWidth * (count % columns) + gap,
      y: cellHeight * Math.floor(count / columns) + gap,
      w: cellWidth * cell - 2 * gap,
      h: (cell < 1 ? cellHeight / 2 : cellHeight) - 2 * gap,
    })
    count += cell
  }
  const canvas = document.createElement('canvas')
  canvas.width = columns * cellWidth
  canvas.height = Math.ceil(count / columns) * cellHeight
  const ctx = canvas.getContext('2d')!
  for (const [page, tile] of tiles) {
    const owner = ordered.find((p) => p.page === page)!
    const ratio = ratioOf(owner)
    const { x, y, w, h } = tile
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, w, h)
    ctx.clip()
    paintPage(ctx, page, ratio, w, h)
    ctx.restore()
    // Extend outer pixels into a gutter so trilinear filtering and oblique
    // views never pick up a line of bright pixels from the adjacent desk.
    ctx.drawImage(canvas, x, y, w, 1, x, y - gap, w, gap)
    ctx.drawImage(canvas, x, y + h - 1, w, 1, x, y + h, w, gap)
    ctx.drawImage(canvas, x, y - gap, 1, h + gap * 2, x - gap, y - gap, gap, h + gap * 2)
    ctx.drawImage(canvas, x + w - 1, y - gap, 1, h + gap * 2, x + w, y - gap, gap, h + gap * 2)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  map.name = 'Workroom atlas'
  return { map, tiles }
}

function place(
  positions: number[],
  uvs: number[],
  indices: number[],
  part: Part,
  tile: Tile,
  width: number,
  height: number,
) {
  const offset = positions.length / 3
  const rotation = new T.Euler(part.rx, part.yaw, part.rz, 'YXZ')
  const normalOffset = part.d / 2 + (part.w < 1 ? 0.0018 : 0.003)
  for (const y of [0, 1])
    for (const x of [0, 1]) {
      const v = new T.Vector3(
        (x - 0.5) * (part.w - 0.002),
        (0.5 - y) * (part.h - 0.002),
        normalOffset,
      ).applyEuler(rotation)
      positions.push(part.x + v.x, part.y + v.y, part.z + v.z)
      uvs.push((tile.x + 0.5 + (tile.w - 1) * x) / width, 1 - (tile.y + 0.5 + (tile.h - 1) * y) / height)
    }
  indices.push(offset, offset + 2, offset + 1, offset + 1, offset + 2, offset + 3)
}

export function officeDisplays(scene: T.Scene, drawings: Drawing[]) {
  const faces = drawings.flatMap(displays)
  if (!faces.length) return
  const { map, tiles } = atlas(faces)
  const pos: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (const { page, part } of faces)
    place(pos, uv, indices, part, tiles.get(page)!, map.image.width, map.image.height)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  const material = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, alphaTest: 0.055 })
  // Far cell batches can omit the laptop itself. Fade the decals first,
  // without rebuilding the batch on camera motion or sampling a clock.
  material.onBeforeCompile = (shader) => {
    const fade = 'varying float deskFade;\n'
    shader.vertexShader =
      fade +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\ndeskFade = 1.0 - smoothstep(10.0, 15.0, length(mvPosition.xyz));',
      )
    shader.fragmentShader =
      fade +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.a *= deskFade;',
      )
  }
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Office displays'
  mesh.renderOrder = -1
  scene.add(mesh)
}
