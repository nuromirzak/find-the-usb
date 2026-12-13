import * as T from 'three'
import { randomSource } from './kit.ts'
import { halfWidth, halfDepth } from './layout.ts'
import { type Lighting, between } from './skies.ts'

export const cornerBed = { x: halfWidth + 5.572, z: 5.593 }

type Tree = {
  species: 'fir' | 'linden' | 'maple' | 'poplar' | 'flowers'
  x: number
  z: number
  h: number
}

// One deterministic layout for the pavement builders and the foliage renderer.
// The gap in front of the main doors leaves a long view to the mountains.
export function planting(half: number, entrance: boolean) {
  const rand = randomSource(21947 + (entrance ? 13 : 0) + Math.floor(half))
  const trees: Tree[] = []
  for (const sign of [-1, 1]) {
    trees.push({
      species: sign > 0 ? 'maple' : 'linden',
      x: sign * (entrance ? 12.4 : 8.418),
      z: 5.547,
      h: 7.641 + rand() * 0.749,
    })
    for (let i = 0; i < (half > 40 ? 2 : 1); i++) {
      trees.push({
        species: i === 0 && sign === 1 ? 'fir' : i === 0 ? 'maple' : 'linden',
        x: sign * (24.1 + i * 18.397 + 2.297 * rand()),
        z: 5.341,
        h: i === 0 && sign === 1 ? 6.5 : 6.791 + rand() * 2.27,
      })
    }
    for (let j = 0; j < 5; j++) {
      trees.push({
        species: j % 2 === 0 ? 'fir' : j === 1 ? 'linden' : 'maple',
        x: sign * (6.986 + j * (half - 8) * 0.248 + rand() * 2.443),
        z: 24.694 + rand(),
        h: j % 2 ? 7.852 + rand() * 2.716 : 4.62 + rand() * 3.228,
      })
    }
    if (half < 40) continue
    for (let j = 0; j < 6; j++) {
      trees.push({
        species: 'poplar',
        x: sign * (5.593 + j * 3.813),
        z: 34.204 + rand() * 5.487,
        h: 4.292 + 4.671 * rand(),
      })
    }
    for (let j = 0; j < 4; j++) {
      trees.push({
        species: j === 2 ? 'poplar' : 'fir',
        x: sign * (half + 24.67 + j * 7.184),
        z: 25.357 + 1.111 * rand(),
        h: 4.492 + rand() * 3.49,
      })
    }
  }
  if (half === halfWidth) {
    // A second, irregular line closes the view under the distant skyline.
    const count = entrance ? 18 : 12
    for (let i = 0; i < count; i++) {
      trees.push({
        species: i % 5 === 0 ? 'poplar' : i % 3 === 1 ? 'fir' : 'linden',
        x: -24.188 + i * 2.633 + rand() * 0.885,
        z: 39.688 + rand() * 3.718,
        h: 6.174 + rand() * 3.283,
      })
    }
  }
  return trees
}

export function poles(half: number, entrance: boolean) {
  const points = [-1, 1].map((sign) => ({ x: sign * 5.406, z: 8.677 }))
  for (const { x, z } of planting(half, entrance)) {
    if (z < 9 && Math.abs(x) > 18) points.push({ x: x + Math.sign(x) * 5.443, z: 8.811 })
  }
  return points
}

// Three broadleaf sprays and a conifer bough share one cutout atlas. Stems
// always start at the middle of the lower edge, so all twigs join real limbs.
function foliageAtlas() {
  const rand = randomSource(1205)
  const size = 384
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2 * size
  const ctx = canvas.getContext('2d')!
  ctx.lineCap = 'round'
  function gray(light: number) {
    const b = Math.round(255 * light)
    return 'rgb(' + b + ',' + b + ',' + b + ')'
  }
  function line(ax: number, ay: number, bx: number, by: number, width: number, value: number) {
    ctx.strokeStyle = gray(value)
    ctx.lineWidth = width
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    ctx.stroke()
  }
  for (let tile = 0; tile < 4; tile++) {
    const fir = tile === 3
    ctx.save()
    ctx.translate(((tile % 2) + 0.5) * size, (2 - Math.floor(tile / 2)) * size)
    ctx.scale(size, -size)
    ctx.beginPath()
    ctx.rect(-0.492, 0.004, 0.984, 0.988)
    ctx.clip()
    line(0, 0, 0, 0.88, 0.012, 0.29)
    const count = fir ? 38 : 20
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count
      const side = i % 2 ? -1 : 1
      const width = fir ? 0.462 * (1 - 0.9 * t) : 0.435 * Math.pow(Math.sin(0.23 + t * 2.876), 0.68)
      const length = side * width * (0.69 + 0.31 * rand())
      const y = t * 0.779 + 0.043
      const rise = (0.147 + rand() * 0.186) * (1 - t * 0.672)
      line(0, y, length, y + rise, fir ? 0.011 : 0.007, 0.416)
      const n = fir ? 19 : 39
      for (let j = 0; j < n; j++) {
        const u = (j + rand()) / n
        const a = length * u
        const b = y + rise * u
        const splay = (j % 2 ? 1 : -1) * (0.038 + 0.048 * rand())
        const light = 0.326 + 0.277 * t + 0.39 * rand()
        if (fir) {
          line(a, b, a + 0.071 * side, b + splay, 0.013 + rand() * 0.019, light)
          line(a, b, a + 0.072 * side, b + splay * 0.57, 0.007, light * 1.06)
        } else {
          const x = a + (rand() - 0.5) * 0.096
          const z = b + splay * 0.949
          line(a, b, x, z, 0.004, 0.44)
          const r = (0.014 + rand() * 0.021) * (tile === 2 ? 1.11 : 1)
          ctx.fillStyle = gray(light)
          ctx.beginPath()
          ctx.ellipse(x, z, r, r * (0.31 + rand() * 0.43), rand() * 2.94, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.restore()
  }
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 12, 12)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 2
  return map
}

const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const sun = new T.Vector3(-0.57, 0.78, 0.241)
const bark = new T.Color(0x674b38)
const shades = {
  maple: [0xb75a1c, 0xd7781f, 0xd98721, 0xe89e22, 0xe9a832],
  linden: [0x3e622f, 0x5c8432, 0x6e842d, 0x7f9f41, 0x9fb04c],
  poplar: [0x6a822b, 0x9ba643, 0xac9631],
  fir: [0x193d37, 0x235440, 0x2c684b, 0x34755e],
}

function grow(trees: Tree[], seed: number) {
  const rand = randomSource(seed)
  const xyz: number[] = [],
    uv: number[] = [],
    tint: number[] = [],
    indices: number[] = []
  const vertex = (p: T.Vector3, color: T.Color, k: number, u = 0.009, v = 0.991) => {
    xyz.push(p.x, p.y, p.z)
    uv.push(u, v)
    tint.push(color.r * k, color.g * k, color.b * k)
  }
  function branch(start: T.Vector3, end: T.Vector3, radius: number, tip: number, n = 5) {
    const axis = end.clone().sub(start).normalize()
    const a = axis
      .clone()
      .cross(Math.abs(axis.z) > 0.89 ? up : new T.Vector3(0, 0, 1))
      .normalize()
    const b = axis.clone().cross(a)
    const base = xyz.length / 3
    for (let j = 0; j < n; j++) {
      const angle = (tau * j) / n
      const normal = a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b, Math.sin(angle))
      const light = (0.81 + 0.32 * normal.dot(sun)) * (0.78 + 0.36 * rand())
      vertex(start.clone().addScaledVector(normal, radius), bark, light * 0.76)
      vertex(end.clone().addScaledVector(normal, tip), bark, light)
      const i = base + 2 * j,
        next = base + 2 * ((j + 1) % n)
      indices.push(i, next, i + 1, next, next + 1, i + 1)
    }
  }
  function spray(
    base: T.Vector3,
    direction: T.Vector3,
    width: number,
    angle: number,
    tile: number,
    tone: T.Color,
    light: number,
  ) {
    const axis = direction.clone().normalize()
    const wing = new T.Vector3()
      .crossVectors(axis, up)
      .normalize()
      .applyAxisAngle(axis, angle)
      .multiplyScalar(width / 2)
    const tip = base.clone().add(direction)
    const u = (tile % 2) * 0.5,
      v = Math.floor(tile / 2) * 0.5
    const i = xyz.length / 3
    vertex(base.clone().sub(wing), tone, light * 0.61, u + 0.017, v + 0.004)
    vertex(base.clone().add(wing), tone, light * 0.676, u + 0.483, v + 0.004)
    vertex(tip.clone().sub(wing), tone, light * 1.061, u + 0.017, v + 0.482)
    vertex(tip.clone().add(wing), tone, light * 1.166, u + 0.483, v + 0.482)
    if (base.z > 10 || tile === 3 || width < 0.9) {
      indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
    } else {
      const bulge = wing.clone().cross(axis).multiplyScalar(0.388)
      const midpoint = base.clone().lerp(tip, 0.47).add(bulge)
      vertex(midpoint, tone, light * 1.061, u + 0.249, v + 0.251)
      indices.push(i, i + 1, i + 4, i + 1, i + 3, i + 4, i + 3, i + 2, i + 4, i + 2, i, i + 4)
    }
  }
  for (const { x, z, h, species } of trees) {
    const near = z < 9,
      fir = species === 'fir',
      poplar = species === 'poplar'
    const stem = new T.Vector3(x, near ? 0.493 : -0.049, z)
    if (species === 'flowers') {
      // Chrysanthemums in the four raised corner beds. Cupped, scalloped
      // corollas rise above a spiral of low foliage and taller central sprays.
      stem.y = 0.554
      for (let i = 0; i < 78; i++) {
        const radius = 1.535 * Math.sqrt((i + 0.5) / 78)
        const angle = i * 2.399
        const base = stem.clone().add(new T.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius))
        const height = 0.316 + 0.891 * Math.exp(-radius * radius * 1.872) + rand() * 0.213
        const leaf = new T.Color([0x58692d, 0x64782c, 0x426539, 0x27523f][i % 4])
        for (let k = 0; k < 5; k++) {
          const a = (k * tau) / 5 + angle
          const direction = new T.Vector3(
            0.313 * Math.cos(a),
            height * (0.764 + rand() * 0.361),
            0.312 * Math.sin(a),
          )
          spray(base, direction, 0.558, rand() * 1.61 - 0.805, k % 3, leaf, 1.192)
        }
        if (radius < 0.923) continue
        const petal = new T.Color([0xea6822, 0xe0a719, 0xbe3c25, 0xe59723, 0xdc4d26][i % 5])
        const center = base
          .clone()
          .add(new T.Vector3(0.053 * Math.cos(angle), height + 0.017, 0.05 * Math.sin(angle)))
        const size = 0.069 + rand() * 0.054
        const first = xyz.length / 3
        vertex(center, new T.Color(0xffbf2c), 1.163)
        for (let j = 0; j < 14; j++) {
          const a = (tau * j) / 14
          const r = j % 2 ? size : size * 0.659
          const offset = new T.Vector3(Math.cos(a) * r, (j % 2 ? 0.416 : 0.271) * size, Math.sin(a) * r)
          vertex(center.clone().add(offset), petal, 0.718 + rand() * 0.56)
          indices.push(first, first + j + 1, first + 1 + ((j + 1) % 14))
        }
      }
      continue
    }
    const drift = rand() * tau
    const trunk = (t: number) => {
      const lean = fir ? 0.007 : 0.054
      const bend = lean * Math.sin(t * 5.51)
      return stem.clone().add(new T.Vector3(Math.cos(drift) * bend * h, h * t, Math.sin(drift) * bend * h))
    }
    const palette = shades[species]
    const tone = (i: number) =>
      new T.Color(palette[Math.min(palette.length - 1, Math.floor(i * palette.length))])
    if (near) {
      // Low perennials spill just over the concrete planter rim.
      for (let j = 0; j < 19; j++) {
        const shrub = stem.clone().add(new T.Vector3((j - 9) * 0.278, 0.002, (rand() - 0.5) * 0.94))
        const height = 0.231 + rand() * 0.324
        const plant = new T.Color([0x5c7442, 0xb56539, 0x7c923c, 0x38564c][j % 4])
        for (let i = 0; i < 7; i++) {
          const a = i * 2.399
          const reach = 0.229 + 0.147 * rand()
          const fan = new T.Vector3(
            Math.cos(a) * reach,
            height * (0.627 + rand() * 0.487),
            Math.sin(a) * reach,
          )
          spray(shrub, fan, 0.542, rand() - 0.5, j % 3, plant, 0.973 + rand() * 0.428)
        }
      }
    }
    if (fir) {
      branch(stem, trunk(0.939), h * 0.022, h * 0.003, 7)
      const whorls = near ? 12 : 11
      for (let k = 0; k < whorls; k++) {
        const t = k / whorls
        const base = trunk(near ? 0.356 + t * 0.564 : 0.201 + t * 0.718)
        const n = near ? 13 : 8
        for (let j = 0; j < n; j++) {
          const angle = (j * tau) / n + k * 2.416 + rand() * 0.24
          const reach = h * (0.216 - 0.155 * t) * (0.8 + rand() * 0.395)
          const length = new T.Vector3(
            Math.cos(angle) * reach,
            h * (t * 0.121 - 0.085 + rand() * 0.059),
            Math.sin(angle) * reach,
          )
          const color = tone(t * 0.61 + rand() * 0.39)
          const intensity = 1.386 + length.clone().normalize().dot(sun) * 0.476
          spray(base, length, reach * 0.86, rand() * 0.47 - 0.235, 3, color, intensity)
          spray(base, length, reach * 0.59, 1.34 + rand() * 0.4, 3, color, intensity * 0.847)
        }
      }
      for (let i = 0; i < 5; i++) {
        const angle = (tau * i) / 5
        spray(
          trunk(0.84),
          new T.Vector3(0.049 * h * Math.cos(angle), 0.188 * h, 0.049 * h * Math.sin(angle)),
          0.085 * h,
          0.2,
          3,
          tone(0.92),
          1.39,
        )
      }
      continue
    }
    const limbs = near ? 12 : z > 30 ? 7 : 10
    let prev = stem,
      radius = h * (poplar ? 0.016 : 0.022)
    const green = poplar ? tone(rand()) : null
    for (let j = 0; j < limbs; j++) {
      const t = j / (limbs - 1)
      const pivot = trunk(0.263 + t * 0.501)
      const r = h * (0.018 - 0.015 * t) * (poplar ? 0.7 : 1)
      branch(prev, pivot, radius, r, near ? 7 : 5)
      prev = pivot
      radius = r
      const angle = j * 2.39996 + drift + 0.419 * rand()
      const reach = h * (poplar ? 0.12 : 0.318) * (1 - 0.61 * t) * (0.831 + 0.295 * rand())
      const dx = Math.cos(angle),
        dz = Math.sin(angle)
      const height = h * (0.128 + rand() * 0.087) * (1 - 0.375 * t)
      const elbow = pivot.clone().add(new T.Vector3(dx * reach * 0.528, height * 0.48, dz * reach * 0.528))
      branch(pivot, elbow, r * 0.623, r * 0.354)
      const sprays = near ? 4 : 3
      for (let i = 0; i < sprays; i++) {
        const side = angle + ((i - sprays * 0.5 + 0.5) * 1.793) / sprays + rand() * 0.21
        const outward = new T.Vector3(Math.cos(side), 0, Math.sin(side))
        const fork = elbow.clone().addScaledVector(outward, reach * (0.279 + 0.172 * rand()))
        fork.y += height * (0.232 + rand() * 0.437)
        if (near || !poplar) branch(elbow, fork, r * 0.286, 0.009, 4)
        const light = 1.062 + 0.457 * t + 0.376 * sun.dot(outward) + 0.198 * rand()
        const color = green ?? tone(rand() * 0.746 + t * 0.253)
        const tile = Math.floor(rand() * 3)
        const leaves = outward.clone().multiplyScalar(h * (poplar ? 0.059 : 0.118) * (0.832 + 0.417 * rand()))
        leaves.y = h * (0.156 + rand() * 0.092) * (poplar ? 1.147 : 1)
        const width = h * (poplar ? 0.176 : 0.234) * (0.951 + rand() * 0.227)
        const base = elbow.clone().lerp(fork, poplar ? 0 : 0.421)
        spray(base, leaves, width, rand() - 0.5, tile, color, light)
        leaves.y *= 0.472
        leaves.multiplyScalar(1.133)
        spray(base, leaves, width * 0.986, 1.271 + rand() * 0.614, (tile + 1) % 3, color, light * 0.975)
        if (near) {
          leaves.y = -h * (0.011 + 0.047 * rand())
          spray(fork, leaves, width * 0.688, 0.677 + rand() * 0.748, (tile + 2) % 3, color, light * 0.715)
        }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setIndex(indices)
  g.computeBoundingSphere()
  return g
}

// A soft, irregular shadow is projected onto each near sidewalk. Drawing
// flattened leaf meshes here would cost thousands of transparent fragments.
function dappledShade(scene: T.Scene) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const rand = randomSource(8439)
  ctx.fillStyle = 'rgba(16,21,26,.214)'
  for (let j = 0; j < 30; j++) {
    const theta = j * 2.4
    const r = 79 * Math.sqrt(rand())
    const x = 128 + Math.cos(theta) * r,
      z = 128 + Math.sin(theta) * r
    for (let i = 0; i < 110; i++) {
      const a = rand() * tau,
        d = 33 * Math.sqrt(rand())
      ctx.beginPath()
      ctx.ellipse(x + Math.sin(a) * d, z + Math.cos(a) * d, 2 + rand() * 6, 2 + rand() * 4, a, 0, tau)
      ctx.fill()
    }
  }
  const material = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, 32)
  const up = new T.Vector3(0, 1, 0)
  let count = 0
  for (let side = 0; side < 4; side++) {
    const half = side % 2 === 0 ? halfWidth : halfDepth
    const span = side % 2 === 0 ? halfDepth : halfWidth
    for (const { x, z, h, species } of planting(half, side === 0)) {
      if (z > 9) continue
      const w = h * (species === 'fir' ? 0.61 : 1.14)
      const center = new T.Vector3(x, -0.012, z + span).applyAxisAngle(up, (side * Math.PI) / 2)
      center.x += h * 0.352
      center.z -= h * 0.232
      const transform = new T.Matrix4().makeRotationFromEuler(
        new T.Euler(-Math.PI / 2, rand() * tau, 0, 'YXZ'),
      )
      mesh.setMatrixAt(count++, transform.scale(new T.Vector3(w, w * 0.843, 1)).setPosition(center))
    }
  }
  mesh.count = count
  scene.add(mesh)
  const density = { day: 0.516, sunset: 0.635, rain: 0.082, night: 0.071 }
  return (mode: Lighting) => {
    material.opacity = between(mode, density)
  }
}

export function boulevard(scene: T.Scene) {
  const shade = dappledShade(scene)
  const foliage = new T.MeshBasicMaterial({
    map: foliageAtlas(),
    vertexColors: true,
    alphaTest: 0.34,
    side: T.DoubleSide,
  })
  const breeze = { value: 0 }
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <fog_fragment>',
      `
      #ifdef USE_FOG
        float fade = smoothstep(fogNear,fogFar*1.28,vFogDepth);
        gl_FragColor.rgb = mix(gl_FragColor.rgb,fogColor,fade);
      #endif
    `,
    )
    shader.vertexShader =
      'uniform float breeze;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float t=sin(1.26*breeze+.36*position.x+.29*position.z)+.45*sin(2.6*breeze+position.y);
      transformed.x+=.018*t*fract(uv.y*2.)*step(.015,uv.x);
    `,
      )
  }
  const sectors: { mesh: T.Mesh; center: T.Vector3; r: number }[] = []
  for (let face = 0; face < 4; face++) {
    const half = face % 2 === 0 ? halfWidth : halfDepth
    const origin = face % 2 === 0 ? halfDepth : halfWidth
    const chunks = new Map<string, Tree[]>()
    const plants = planting(half, face === 0)
    if (half === halfWidth) {
      for (const sign of [-1, 1])
        plants.push({ x: sign * cornerBed.x, z: cornerBed.z, h: 1.8, species: 'flowers' })
    }
    for (const plant of plants) {
      const k = Math.floor(plant.x / 25) + ':' + (plant.z < 9)
      if (!chunks.has(k)) chunks.set(k, [])
      chunks.get(k)!.push(plant)
    }
    for (const trees of chunks.values()) {
      const mesh = new T.Mesh(grow(trees, 10879 + sectors.length * 391), foliage)
      mesh.rotation.y = (face * Math.PI) / 2
      mesh.translateZ(origin)
      mesh.updateMatrixWorld()
      const bounds = mesh.geometry.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld)
      sectors.push({ mesh, center: bounds.center, r: bounds.radius })
      scene.add(mesh)
    }
  }
  const exposure = {
    day: [1.091, 1.105, 1.126],
    sunset: [1.153, 0.782, 0.568],
    rain: [0.327, 0.412, 0.512],
    night: [0.064, 0.092, 0.173],
  }
  const other = new T.Color()
  return (dt: number, eye: T.Vector3, sky: Lighting) => {
    breeze.value += dt * (sky.from === 'rain' ? 1.871 : 1)
    const [r, g, b] = exposure[sky.from]
    const [x, y, z] = exposure[sky.to]
    shade(sky)
    foliage.color.setRGB(r, g, b).lerp(other.setRGB(x, y, z), sky.alpha)
    const distance = scene.fog instanceof T.Fog ? scene.fog.far * 1.28 : 54
    for (const { mesh, center, r } of sectors)
      mesh.visible = center.distanceToSquared(eye) < (distance + r) ** 2
  }
}
