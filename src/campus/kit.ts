// Pure construction data. The same blueprints drive the renderer, collision,
// floor plans and reachability tests without requiring a WebGL context.
export const rise = 5.4
export type Finish =
  | 'oak'
  | 'ply'
  | 'walnut'
  | 'stone'
  | 'brick'
  | 'tile'
  | 'carpet'
  | 'metal'
  | 'steel'
  | 'brass'
  | 'glass'
  | 'leather'
  | 'white'
  | 'ink'
  | 'light'
  | 'bulb'
  | 'ice'
  | 'fern'
export type Surface = number | Finish | { base: Finish; tint: number }
export type Shape = 'box' | 'soft' | 'cyl' | 'oval' | 'hex' | 'leaf' | 'shade' | 'prism'
export type Kind = 'case' | 'folder' | 'drawer' | 'tote' | 'tin' | 'album' | 'carton' | 'radio'
export type Evidence = 'cup' | 'page' | 'van'
export type LooseKind = 'paper' | 'parcel' | 'ball' | 'mug' | 'cone' | 'cube'
export type Position = { x: number; y: number; z: number; yaw: number }
export type Bounds = Position & { w: number; h: number; d: number }
export type Part = Bounds & {
  shape: Shape
  mat: Surface
  rx: number
  rz: number
  ratio: number
  distance: number
}
export type Typeface = 'bold' | 'normal' | 'mono' | 'italic'
export type Lettering = Position & {
  label: string
  w: number
  h: number
  ink: number
  back: number | null
  rx: number
  font: Typeface
  distance: number
}
export type Halo = Position & { size: number; color: number; opacity: number }
export type Site<K extends string = Kind> = Position & { area: string; kind: K }
export type DeviceKind =
  'sorter' | 'directory' | 'espresso' | 'timer' | 'treadmill' | 'turntable' | 'architect'
export type Device = Site<DeviceKind> & { width: number; height: number; depth: number }
export type Floor = 0 | 1
export interface Area {
  id: string
  name: string
  level: Floor
  x: number
  z: number
  w: number
  d: number
  landmark?: string
  accent?: number
}
export type Doorway = Bounds & { side: number; tint: number }
export type Drawing = {
  doors: Doorway[]
  area: Area
  blocks: Bounds[]
  decks: Bounds[]
  parts: Part[]
  labels: Lettering[]
  glows: Halo[]
  sites: Site[]
  clues: Site<Evidence>[]
  loose: Site<LooseKind>[]
  devices: Device[]
}

export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function blueprint(area: Area, build: (s: Zone) => void): Drawing {
  const drawing: Drawing = {
    area,
    blocks: [],
    decks: [],
    parts: [],
    labels: [],
    glows: [],
    sites: [],
    clues: [],
    loose: [],
    devices: [],
    doors: [],
  }
  let hash = 13
  for (const c of area.id) hash = Math.imul(hash, 31) + c.charCodeAt(0)
  const zone = new Zone(drawing, { x: area.x, y: rise * area.level, z: area.z, yaw: 0 }, randomSource(hash))
  build(zone)
  return drawing
}

export class Zone {
  readonly w: number
  readonly d: number
  readonly rand: () => number
  readonly drawing: Drawing
  private origin: Position
  private distance: number
  private cos: number
  private sin: number
  constructor(drawing: Drawing, origin: Position, rand: () => number, distance = Infinity) {
    this.drawing = drawing
    this.origin = origin
    this.distance = distance
    this.w = drawing.area.w
    this.d = drawing.area.d
    this.rand = rand
    this.cos = Math.cos(origin.yaw)
    this.sin = Math.sin(origin.yaw)
  }
  private at(x: number, y: number, z: number, yaw: number): Position {
    return {
      x: this.origin.x + x * this.cos + z * this.sin,
      y: this.origin.y + y,
      z: this.origin.z + z * this.cos - x * this.sin,
      yaw: this.origin.yaw + yaw,
    }
  }
  local(x: number, y: number, z: number, yaw = 0) {
    return new Zone(this.drawing, this.at(x, y, z, yaw), this.rand, this.distance)
  }
  detail(distance: number) {
    return new Zone(this.drawing, this.origin, this.rand, Math.min(distance, this.distance))
  }
  private part(
    shape: Shape,
    mat: Surface,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw: number,
    rx: number,
    rz: number,
    ratio = 1,
  ) {
    this.drawing.parts.push({
      ...this.at(x, y, z, yaw),
      shape,
      mat,
      w,
      h,
      d,
      rx,
      rz,
      ratio,
      distance: this.distance,
    })
  }
  box(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    rx = 0,
    rz = 0,
  ) {
    this.part('box', mat, x, y, z, w, h, d, yaw, rx, rz)
  }
  prism(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    rx = 0,
    rz = 0,
  ) {
    this.part('prism', mat, x, y, z, w, h, d, yaw, rx, rz)
  }
  soft(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    rx = 0,
    rz = 0,
  ) {
    this.part('soft', mat, x, y, z, w, h, d, yaw, rx, rz)
  }
  cyl(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    radius: number,
    height: number,
    topRadius = radius,
    rx = 0,
    rz = 0,
    yaw = 0,
  ) {
    this.part('cyl', mat, x, y, z, 2 * radius, height, 2 * radius, yaw, rx, rz, topRadius / radius)
  }
  hex(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    radius: number,
    height: number,
    yaw = 0,
    rx = 0,
    rz = 0,
  ) {
    this.part('hex', mat, x, y, z, 2 * radius, height, 2 * radius, yaw, rx, rz)
  }
  oval(
    mat: Surface,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    yaw = 0,
    rx = 0,
    rz = 0,
  ) {
    this.part('oval', mat, x, y, z, w, h, d, yaw, rx, rz)
  }
  private span(
    shape: Shape,
    mat: Surface,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    width: number,
    depth: number,
  ) {
    const dx = bx - ax,
      dy = by - ay,
      dz = bz - az
    const length = Math.hypot(dx, dy, dz)
    if (length < 1e-6) return
    // Orient local Y along the segment. Local X stays horizontal.
    this.part(
      shape,
      mat,
      (ax + bx) / 2,
      (ay + by) / 2,
      (az + bz) / 2,
      width,
      length,
      depth,
      Math.atan2(dx, dz),
      Math.acos(Math.max(-1, Math.min(1, dy / length))),
      0,
    )
  }
  pipe(mat: Surface, ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number) {
    this.span('cyl', mat, ax, ay, az, bx, by, bz, radius * 2, radius * 2)
  }
  beam(
    mat: Surface,
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    width: number,
    depth = width,
  ) {
    this.span('box', mat, ax, ay, az, bx, by, bz, width, depth)
  }
  block(x: number, z: number, w: number, d: number, h = 3, base = 0, yaw = 0) {
    this.drawing.blocks.push({ ...this.at(x, base, z, yaw), w, h, d })
  }
  deck(x: number, z: number, w: number, d: number, h: number, base = 0, yaw = 0) {
    const step = { ...this.at(x, base, z, yaw), w, h, d }
    this.drawing.blocks.push(step)
    this.drawing.decks.push(step)
  }
  wall(mat: Surface, x: number, z: number, w: number, d: number, h = 3.65, base = 0, yaw = 0) {
    this.box(mat, x, base + h / 2, z, w, h, d, yaw)
    this.block(x, z, w, d, h, base, yaw)
  }
  glaze(x: number, z: number, w: number, h = 3.65, yaw = 0) {
    const room = this.local(x, 0, z, yaw)
    room.wall('glass', 0, 0, w, 0.022, h)
    const panels = Math.ceil(w / 1.48)
    for (let i = 0; i <= panels; i++) room.box('metal', (i / panels - 0.5) * w, h / 2, 0, 0.05, h, 0.065)
    for (const y of [0.048, h - 0.048]) room.box('metal', 0, y, 0, w, 0.096, 0.075)
    if (h > 2.7) room.box('metal', 0, 2.42, 0, w, 0.04, 0.065)
    const strip = room.detail(12)
    for (let i = 0; i < panels; i++) {
      const px = ((i + 0.5) / panels - 0.5) * w
      for (const face of [-1, 1]) strip.box(0xb8cdce, px, 1.15, 0.012 * face, 0.09, 0.018, 0.002)
    }
  }
  floor(mat: Surface, x: number, z: number, w: number, d: number, offset = 0.01, yaw = 0) {
    this.box(mat, x, offset - 0.012, z, w, 0.024, d, yaw)
  }
  shade(x: number, z: number, w: number, d: number, y = 0.019, strength = 0.45, yaw = 0) {
    this.part('shade', 0xffffff, x, y, z, w, 1, d, yaw, -Math.PI / 2, 0, strength)
  }
  text(
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    ink = 0xffffff,
    back: number | null = null,
    yaw = 0,
    rx = 0,
    font: Typeface = 'bold',
  ) {
    this.drawing.labels.push({
      ...this.at(x, y, z, yaw),
      label,
      w,
      h,
      ink,
      back,
      rx,
      font,
      distance: this.distance,
    })
  }
  glow(x: number, y: number, z: number, size: number, color = 0xffda8b, opacity = 0.35) {
    this.drawing.glows.push({ ...this.at(x, y, z, 0), size, color, opacity })
  }
  plant(x: number, y: number, z: number, height = 1.35, pot: Surface = 0xddd8c9) {
    const p = this.local(x, y, z, this.rand() * 6.28)
    const h = height
    const radius = Math.min(0.32, h * 0.15)
    const rim = radius * 1.85
    p.shade(0, 0, radius * 3.5, radius * 3.1, 0.014, 0.65)
    p.cyl(pot, 0, rim / 2, 0, radius * 0.78, rim, radius)
    const near = p.detail(18)
    near.cyl(pot, 0, rim - 0.023, 0, radius * 1.035, 0.045)
    near.cyl(0x35291f, 0, rim + 0.002, 0, radius * 0.91, 0.012)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399
      const length = h * (0.17 + p.rand() * 0.13)
      const f = (i + 0.2) / 12
      const dx = Math.sin(a) * (0.045 + 0.15 * f) * h
      const dz = Math.cos(a) * (0.045 + 0.15 * f) * h
      const ty = (1 - f * 0.46) * h
      const leaves = [0x46652b, 0x6b8e37, 0x2c5328, 0x547739, 0x345c2c]
      near.pipe(
        0x445323,
        dx * 0.3,
        rim - 0.035,
        dz * 0.3,
        dx,
        ty - length * 0.16,
        dz,
        Math.min(0.007, h * 0.006),
      )
      p.part(
        'leaf',
        leaves[i % leaves.length],
        dx,
        ty,
        dz,
        length * 0.49,
        length,
        length * 0.4,
        a,
        0.24 + f * 1.6,
        (p.rand() - 0.5) * 0.55,
      )
    }
  }
  slider(x: number, z: number, width: number, height: number, side: number, tint: number) {
    const w = width + 0.032
    this.drawing.doors.push({ ...this.at(x, 0, z, 0), w, h: height, d: 0.057, side, tint })
    // Leave space for the retracted panel along the room side of the partition.
    const run = w + 0.044
    this.block(x + side * run, z, w, 0.06, height)
    this.box('metal', x + side * run * 0.5, height + 0.047, z, w + run + 0.08, 0.115, 0.117)
    this.box('ink', x + side * run * 0.5, height - 0.006, z, w + run, 0.012, 0.047)
    for (const face of [-1, 1]) {
      this.box('ink', x, height + 0.061, z + 0.068 * face, 0.196, 0.067, 0.041)
      this.box(0x8dd58d, x, height + 0.058, z + 0.09 * face, 0.119, 0.011, 0.005)
    }
  }
  site(kind: Kind, x: number, y: number, z: number, yaw = 0) {
    this.drawing.sites.push({ ...this.at(x, y, z, yaw), kind, area: this.drawing.area.id })
  }
  loose(kind: LooseKind, x: number, y: number, z: number, yaw = 0) {
    this.drawing.loose.push({ ...this.at(x, y, z, yaw), kind, area: this.drawing.area.id })
  }
  device(
    kind: DeviceKind,
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    depth: number,
    yaw = 0,
  ) {
    this.drawing.devices.push({
      ...this.at(x, y, z, yaw),
      width,
      height,
      depth,
      kind,
      area: this.drawing.area.id,
    })
  }
  evidence(kind: Evidence, x: number, y: number, z: number, yaw = 0) {
    this.drawing.clues.push({ ...this.at(x, y, z, yaw), kind, area: this.drawing.area.id })
  }
}
