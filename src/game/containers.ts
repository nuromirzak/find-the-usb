import * as T from 'three'
import { part, box, disk, shade, print, cord, batch, steel, hoop } from '../objects'
import { album, biscuitTin, recorder, shippingBox } from './keepsakes'
import { painted } from '../materials'
import { symbols, marks, type Mark } from './case'
import type { Kind, Evidence } from '../campus/kit'

const navy = 0x21374a
const dark = 0x202227
const caramel = 0xc39055
const white = 0xf6f3eb
const yellow = 0xffc323
const pi = Math.PI
const styles = {
  album: { color: 0x822f40, lid: 0.116, depth: 0.281, width: 0.39, verb: 'Open album', sound: 'page' },
  tin: { color: 0x1d766a, lid: 0.145, depth: 0.262, width: 0.386, verb: 'Lift tin lid', sound: 'tinLid' },
  carton: {
    color: 0xb7814f,
    lid: 0.175,
    depth: 0.29,
    width: 0.412,
    verb: 'Unpack carton',
    sound: 'cardboard',
  },
  radio: { color: 0x886042, lid: 0.236, depth: 0.31, width: 0.43, verb: 'Eject tape', sound: 'eject' },
  case: { color: 0x37474f, lid: 0.128, depth: 0.274, width: 0.397, verb: 'Unzip case', sound: 'zip' },
  drawer: { color: 0x8f5730, lid: 0.229, depth: 0.291, width: 0.43, verb: 'Pull drawer', sound: 'drawer' },
  folder: { color: 0x38669a, lid: 0.058, depth: 0.294, width: 0.407, verb: 'Lift folder', sound: 'paper' },
  tote: { color: 0xb8a67e, lid: 0.103, depth: 0.271, width: 0.373, verb: 'Unfold tote', sound: 'cloth' },
}
export const siteStyle = (kind: Kind) => styles[kind]
type Label = Mark | 'UV'
const sticker = new Map<Label, T.MeshBasicMaterial>()
function badge(mark: Label) {
  const existing = sticker.get(mark)
  if (existing) return existing
  const map = painted(384, 144, (c) => {
    c.fillStyle = '#ffcc43'
    c.fillRect(0, 0, 384, 144)
    c.fillStyle = '#172230'
    c.font = 'bold 82px Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    if (mark === 'UV') {
      for (let i = 0; i < 4; i++) {
        c.beginPath()
        const x = 32 + 23 * i
        c.moveTo(x, 32)
        c.lineTo(x + 14, 32)
        c.lineTo(x + 34, 112)
        c.lineTo(x + 20, 112)
        c.fill()
      }
      c.font = 'bold 64px Arial'
      c.fillText('UV', 249, 76)
      c.font = 'bold 28px Arial'
      c.fillText('✦', 326, 52)
      return
    }
    c.fillText(symbols[mark], 63, 72)
    c.font = 'bold 43px Arial'
    c.fillText(mark.toUpperCase(), 230, 75, 249)
  })
  const mat = new T.MeshBasicMaterial({ map })
  sticker.set(mark, mat)
  return mat
}

function pouch(body: T.Group, lid: T.Group) {
  box(body, 0x27343e, 0, 0.032, 0, 0.397, 0.063, 0.274, 0.021)
  box(body, 0x161921, 0, 0.067, 0, 0.391, 0.014, 0.271, 0.006)
  box(lid, 0x394c55, 0, 0.027, 0.135, 0.397, 0.053, 0.273, 0.018)
  box(lid, 0x1e2d34, 0, 0.054, 0.135, 0.37, 0.005, 0.249, 0.002)
  for (let j = 0; j < 31; j++) box(body, steel, (j - 15) * 0.011, 0.066, 0.136, 0.005, 0.005, 0.004)
  box(lid, steel, 0.174, 0.006, 0.277, 0.016, 0.018, 0.016, 0.003)
  box(lid, steel, 0.174, 0.009, 0.298, 0.022, 0.006, 0.043, 0.002)
  const cordColor = 0x36404a
  cord(
    lid,
    cordColor,
    0.008,
    [-0.069, 0.029, 0.017],
    [-0.055, 0.029, -0.028],
    [0.055, 0.029, -0.028],
    [0.07, 0.029, 0.017],
  )
}
function binder(body: T.Group, lid: T.Group) {
  box(body, 0x1a375d, 0, 0.009, 0, 0.398, 0.018, 0.289, 0.006)
  for (let j = 0; j < 4; j++)
    box(body, j % 2 ? white : 0xd1d5d2, 0, 0.021 + j * 0.004, 0, 0.386, 0.0038, 0.274).rotation.y =
      j * 0.014 - 0.018
  box(body, 0x375d8e, 0, 0.027, -0.144, 0.407, 0.049, 0.014, 0.005)
  box(lid, 0x38669a, 0, 0.006, 0.148, 0.407, 0.012, 0.294, 0.005)
  box(lid, 0x7794be, -0.17, 0.014, 0.155, 0.017, 0.003, 0.264)
  box(lid, 0x84a9d8, 0.143, 0.006, 0.294, 0.109, 0.009, 0.023, 0.004)
  for (const dx of [-0.14, 0.14]) hoop(body, steel, dx, 0.041, -0.143, 0.018, 0.003).rotation.z = pi / 2
  for (let i = 0; i < 4; i++)
    box(lid, 0xe5e0d6, 0.104, 0.013, 0.164 + 0.024 * i, 0.11 - 0.018 * i, 0.002, 0.004)
}
function cabinet(body: T.Group, tray: T.Group) {
  box(body, 0x583720, 0, 0.013, 0, 0.43, 0.023, 0.291, 0.006)
  for (const side of [-1, 1]) box(body, caramel, side * 0.205, 0.114, 0, 0.019, 0.223, 0.29, 0.004)
  box(body, 0x805335, 0, 0.12, -0.139, 0.413, 0.224, 0.018)
  box(body, 0x282625, 0, 0.119, -0.069, 0.399, 0.172, 0.112)
  box(body, 0x875531, 0, 0.214, 0, 0.438, 0.033, 0.296, 0.007)
  box(body, 0xb98f5e, 0, 0.235, 0, 0.428, 0.014, 0.291, 0.005)
  box(tray, 0x583922, 0, 0.038, 0, 0.38, 0.027, 0.267, 0.004)
  box(tray, 0xc99c62, 0, 0.11, 0.136, 0.391, 0.161, 0.021, 0.005)
  for (const dx of [-0.18, 0.18]) box(tray, 0xad7748, dx, 0.099, 0, 0.019, 0.144, 0.266)
  box(tray, 0xcc9b62, 0, 0.095, -0.128, 0.376, 0.132, 0.015)
  for (const dx of [-0.057, 0.057]) box(tray, steel, dx, 0.121, 0.163, 0.013, 0.013, 0.04)
  box(tray, steel, 0, 0.121, 0.184, 0.144, 0.021, 0.016, 0.005)
  box(tray, 0xd5c7a6, 0, 0.056, 0, 0.356, 0.006, 0.237)
}
function canvasBag(body: T.Group, flap: T.Group) {
  box(body, 0xc7ad80, 0, 0.029, 0, 0.373, 0.053, 0.271, 0.017)
  box(body, 0x928164, 0, 0.048, 0, 0.341, 0.016, 0.243, 0.007)
  box(flap, 0xc5b289, 0, 0.024, 0.133, 0.374, 0.047, 0.265, 0.022)
  for (const side of [-1, 1]) {
    const x = side * 0.094
    box(flap, 0x89714c, x, 0.045, 0.124, 0.027, 0.008, 0.238, 0.003)
    box(flap, 0xede0bb, x, 0.051, 0.147, 0.019, 0.004, 0.221)
    box(body, 0x9f895f, side * 0.157, 0.054, 0, 0.032, 0.019, 0.272, 0.006)
  }
  const thread = 0x806044
  for (const center of [-0.015, 0.015])
    cord(
      flap,
      thread,
      0.008,
      [-0.098, 0.04 + center, 0.242],
      [-0.084, 0.04 + center, 0.32],
      [0.004, 0.039 + center, 0.337],
      [0.086, 0.04 + center, 0.318],
      [0.09, 0.04 + center, 0.241],
    )
  box(flap, 0x21584f, 0, 0.054, 0.065, 0.123, 0.004, 0.033)
}

function filler(group: T.Group, which: Kind, y: number) {
  const p = part(group, 0.02, y, 0, 0.12)
  if (which === 'folder') {
    box(p, 0xffffff, 0, 0.002, 0, 0.237, 0.004, 0.146)
    for (let k = 0; k < 5; k++)
      box(p, 0x637085, -0.016, 0.005, -0.039 + k * 0.018, 0.16 - (k % 2) * 0.04, 0.001, 0.003)
    box(p, 0xf6c22c, 0.07, 0.007, 0.03, 0.071, 0.004, 0.069)
  } else if (which === 'case') {
    hoop(p, 0x1f2022, -0.043, 0.009, 0, 0.058, 0.006)
    hoop(p, 0x333232, -0.042, 0.016, 0, 0.056, 0.005)
    box(p, dark, 0.057, 0.012, 0.011, 0.09, 0.023, 0.046, 0.005)
    box(p, steel, 0.102, 0.012, 0.013, 0.018, 0.01, 0.017)
    cord(
      p,
      dark,
      0.004,
      [-0.038, 0.013, 0.052],
      [-0.007, 0.024, 0.079],
      [0.037, 0.018, 0.065],
      [0.063, 0.015, 0.024],
    )
  } else if (which === 'drawer') {
    box(p, 0x405762, -0.082, 0.011, 0, 0.089, 0.022, 0.132, 0.007)
    for (let j = 0; j < 3; j++) {
      const pen = part(p, 0.027 + 0.041 * j, 0.008, 0.011, (j - 1) * 0.25)
      disk(pen, j % 2 ? redInk : navy, 0, 0, 0, 0.006, 0.157).rotation.x = pi / 2
      box(pen, steel, 0, 0.003, 0.037, 0.012, 0.008, 0.038)
    }
  } else {
    box(p, navy, 0, 0.014, -0.002, 0.172, 0.024, 0.121, 0.006)
    box(p, steel, 0, 0.019, 0.006, 0.126, 0.017, 0.087, 0.002)
    box(p, 0x222b38, 0, 0.029, 0.006, 0.111, 0.002, 0.072)
  }
}
const redInk = 0xb13228
function template(kind: Kind) {
  const { width, depth, lid } = styles[kind]
  const root = new T.Group()
  shade(root, 0, 0.002, 0, width * 1.52, depth * 1.53)
  const moving = part(root)
  const junk = part(root)
  const near = kind === 'carton' || kind === 'radio' ? part(root) : undefined
  if (near) near.name = 'inner leaf'
  if (kind === 'carton') shippingBox(root, moving, near!, junk)
  else if (kind === 'radio') {
    recorder(root, moving, junk)
    box(near!, 0x252e30, 0, 0.128, 0.089, 0.253, 0.009, 0.115, 0.003)
    for (let i = -3; i <= 3; i++) box(near!, 0x6a7576, i * 0.018, 0.133, 0.09, 0.009, 0.002, 0.048)
  } else if (kind === 'album') album(root, moving, junk)
  else if (kind === 'tin') biscuitTin(root, moving, junk)
  else if (kind === 'tote') canvasBag(root, moving)
  else if (kind === 'case') pouch(root, moving)
  else if (kind === 'drawer') cabinet(root, moving)
  else binder(root, moving)
  const base = {
    album: 0.024,
    tin: 0.024,
    carton: 0.058,
    radio: 0.038,
    drawer: 0.061,
    folder: 0.036,
    tote: 0.058,
    case: 0.075,
  }[kind]
  if (['drawer', 'case', 'tote', 'folder'].includes(kind)) filler(junk, kind, base)
  const tag = new T.Mesh(new T.PlaneGeometry(0.148, 0.0555), badge(marks[0]))
  const tagY = {
    drawer: 0.244,
    radio: 0.229,
    case: 0.058,
    tote: 0.056,
    folder: 0.0135,
    carton: 0.006,
    tin: 0.021,
    album: 0.016,
  }
  const tagZ = { drawer: 0.01, radio: -0.091, carton: 0.074 }
  const onHousing = kind === 'drawer' || kind === 'radio'
  tag.position.set(
    0,
    tagY[kind],
    kind === 'carton' || kind === 'drawer' || kind === 'radio' ? tagZ[kind] : depth * 0.64,
  )
  tag.rotation.x = -pi / 2
  tag.name = 'top tag'
  if (onHousing) root.add(tag)
  else moving.add(tag)
  const edge = tag.clone()
  edge.name = 'face tag'
  edge.scale.setScalar(kind === 'drawer' ? 0.82 : 0.548)
  edge.rotation.x = 0
  const edgeY = {
    drawer: 0.072,
    radio: 0.082,
    case: 0.032,
    tote: 0.025,
    folder: 0.025,
    album: 0.059,
    tin: 0.071,
    carton: 0.087,
  }
  const edgeZ = {
    drawer: 0.148,
    radio: 0.154,
    case: 0.14,
    tote: 0.139,
    folder: 0.139,
    album: 0.133,
    tin: 0.129,
    carton: 0.146,
  }
  edge.position.set(0, edgeY[kind], edgeZ[kind])
  if (onHousing) moving.add(edge)
  else root.add(edge)
  moving.name = 'pivot'
  junk.name = 'inside'
  batch(root, new Set(near ? [moving, junk, near] : [moving, junk]))
  return { root, base, lid }
}

const prototypes = new Map<Kind, ReturnType<typeof template>>()
export function container(kind: Kind) {
  if (!prototypes.has(kind)) prototypes.set(kind, template(kind))
  const blueprint = prototypes.get(kind)!
  const root = blueprint.root.clone()
  const moving = root.getObjectByName('pivot')!
  const inside = root.getObjectByName('inside')!
  const top = root.getObjectByName('top tag') as T.Mesh
  const front = root.getObjectByName('face tag') as T.Mesh
  const { lid, base } = blueprint
  const near = root.getObjectByName('inner leaf')
  function tag(mark: Label) {
    front.material = top.material = badge(mark)
  }
  function configure(mark: Mark, selected: boolean, concealed = false) {
    tag(concealed ? 'UV' : mark)
    inside.visible = !selected
    pose(0)
  }
  function pose(progress: number) {
    const t = progress * progress * (3 - 2 * progress)
    if (kind === 'drawer' || kind === 'radio') {
      if (near) near.position.z = -0.11 * T.MathUtils.smoothstep(progress, 0, 0.81)
      const z = t * (kind === 'radio' ? 0.16 : 0.223)
      moving.position.z = inside.position.z = z
      return { y: base, z }
    }
    const hingeY = { case: 0.073, folder: 0.044, tote: 0.059, tin: 0.126, album: 0.102, carton: 0.17 }
    moving.position.set(0, hingeY[kind], -styles[kind].depth * 0.5)
    if (near) {
      near.position.set(0, 0.17, 0.145)
      near.rotation.x = 2.76 * T.MathUtils.smoothstep(progress, 0.13, 1)
      moving.rotation.x = -1.91 * T.MathUtils.smoothstep(progress, 0, 0.84)
    } else {
      moving.rotation.x = -t * (kind === 'tote' ? 1.42 : kind === 'tin' || kind === 'album' ? 1.69 : 1.74)
    }
    return { y: base, z: 0 }
  }
  return { root, configure, pose, base, lid, tag }
}

export function securityCase() {
  const base = new T.Group()
  box(base, yellow, 0, 0.016, 0, 0.226, 0.031, 0.144, 0.011)
  box(base, dark, 0, 0.031, 0, 0.205, 0.008, 0.119, 0.003)
  const lid = part(base, 0, 0.035, -0.069)
  box(lid, 0xffbf21, 0, 0.016, 0.069, 0.226, 0.033, 0.144, 0.011)
  box(lid, navy, 0, 0.031, 0.069, 0.201, 0.011, 0.093, 0.004)
  for (let i = -2; i <= 2; i++) box(lid, white, i * 0.027, 0.039, 0.069, 0.015, 0.005, 0.027)
  box(lid, dark, 0, 0.004, 0.144, 0.064, 0.028, 0.012, 0.004)
  batch(base, new Set([lid]))
  return { base, lid }
}

export const labels: Record<Evidence, string> = {
  cup: 'Café tabs',
  page: 'Print history',
  van: 'Van manifest',
}
export function evidence(kind: Evidence) {
  const root = new T.Group()
  const stand = part(root, 0, 0.101, 0.029)
  stand.rotation.x = -0.553
  shade(root, 0, 0.006, 0, 0.634, 0.423)
  box(root, navy, 0, 0.035, 0, 0.377, 0.069, 0.216, 0.014)
  box(stand, 0xd8bb81, 0, 0.067, 0, 0.384, 0.352, 0.038, 0.012)
  box(stand, white, 0, 0.071, 0.021, 0.346, 0.31, 0.024, 0.004)
  const title = painted(768, 672, (c) => {
    c.fillStyle = '#f9f4e3'
    c.fillRect(0, 0, 768, 672)
    c.fillStyle = '#20313b'
    c.textAlign = 'left'
    c.font = 'bold 84px DM,Arial'
    c.fillText(kind.toUpperCase(), 45, 121)
    c.font = 'bold 52px DM,Arial'
    c.fillText(labels[kind], 46, 206)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 === 1 ? '#d3cebf' : '#a3a39e'
      c.fillRect(47, 252 + i * 41, 623 - (i % 3) * 43, 13)
    }
    c.fillStyle = '#f9c343'
    c.fillRect(508, 0, 208, 132)
    c.fillStyle = '#242932'
    c.font = 'bold 44px DM,Arial'
    c.fillText('COPY', 546, 89)
  })
  print(stand, title, 0, 0.062, 0.036, 0.343, 0.304)
  box(stand, steel, 0, 0.229, 0.035, 0.147, 0.046, 0.027, 0.006)
  const clip = part(stand, 0, 0.228, 0.054)
  box(clip, 0x3b3d40, 0, 0.02, 0.006, 0.104, 0.079, 0.019, 0.004)
  const flag = part(root, -0.183, 0.011, -0.047, -0.17)
  box(flag, yellow, 0, 0.2, 0, 0.034, 0.37, 0.014)
  box(flag, yellow, 0.077, 0.37, 0, 0.179, 0.103, 0.015, 0.004)
  const mat = painted(512, 240, (c) => {
    c.fillStyle = '#ffca2e'
    c.fillRect(0, 0, 512, 240)
    c.fillStyle = '#192739'
    c.font = 'bold 159px DM,Arial'
    c.fillText(kind.toUpperCase(), 45, 178, 421)
  })
  print(flag, mat, 0.08, 0.37, 0.008, 0.172, 0.084)
  batch(root, new Set([clip]))
  return { root, clip }
}

export function transferCard(holes: number[]) {
  const group = new T.Group()
  box(group, white, 0, 0, 0, 0.221, 0.011, 0.154, 0.004)
  const texture = painted(576, 388, (c) => {
    c.fillStyle = '#0e4955'
    c.fillRect(0, 0, 576, 388)
    c.fillStyle = '#ffe280'
    c.fillRect(15, 18, 546, 73)
    c.font = 'bold 48px Barlow,Arial'
    c.fillStyle = '#193141'
    c.fillText('PUNCH CARD   /   TRANSFER', 31, 70)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        c.fillStyle = holes.includes(4 * j + i) ? '#e9f1e6' : '#468289'
        c.fillRect(23 + i * 64, 110 + j * 64, 54, 54)
      }
    c.font = 'bold 37px DM,Arial'
    c.fillStyle = '#faf1ce'
    c.fillText('RE-ROUTED', 300, 164)
    c.fillText('↗', 316, 225)
    for (let i = 0; i < 46; i++) c.fillRect(306 + i * 5, 292, 1 + ((i * 35) % 3), 52)
  })
  print(group, texture, 0, 0.006, 0, 0.217, 0.149, true)
  return group
}
