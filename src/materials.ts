import * as T from 'three'

// Keep the wear, threads and leaf angles identical across restarts.
export function sequence(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export function painted(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function grain(ctx: CanvasRenderingContext2D, strength: number) {
  const random = sequence(74)
  const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const fiber = (random() + random() - 1) * strength
    data[i] += fiber
    data[i + 1] += fiber
    data[i + 2] += fiber
  }
  ctx.putImageData(pixels, 0, 0)
}

let oakMaterial: T.MeshStandardMaterial | undefined

export function oak() {
  if (oakMaterial) return oakMaterial
  const map = painted(768, 1536, (ctx) => {
    const random = sequence(27)
    const img = ctx.createImageData(768, 1536)
    // Eight independently sawn staves with low contrast growth rings and long pores.
    for (let board = 0; board < 8; board++) {
      const hue = 13 * (random() - 0.5)
      const center = random() * 2.6 - 0.8
      const phase = random() * 6
      const pores = Array.from({ length: 480 }, () => random())
      for (let y = 0; y < 1536; y++) {
        const h = y / 1536
        const drift = 0.018 * Math.cos(8 * h + phase) + 0.004 * Math.sin(25 * h + phase)
        for (let x = 0; x < 96; x++) {
          const p = x / 96 + drift + 0.003 * random()
          const u = p - center
          const v = (h - 0.5) * 1.8 + 0.22 * Math.sin(phase)
          const rings = Math.sqrt(u * u + 0.065 * v * v + 0.002) * 83
          const pattern = Math.cos(rings + 0.65 * Math.cos(rings * 0.43))
          const poresIndex = Math.floor((p + 0.6) * 210)
          const pore = pores[poresIndex]
          const value =
            hue +
            4.3 * pattern -
            (pattern > 0.83 ? 6 : 0) +
            (pore - 0.5) * 16 +
            6 * Math.sin(p * 16 + phase) +
            (random() - 0.5) * 8 -
            (x === 0 ? 14 : 0)
          const i = (y * 768 + board * 96 + x) * 4
          img.data[i] = 207 + value * 0.76
          img.data[i + 1] = 172 + value
          img.data[i + 2] = 124 + value
          img.data[i + 3] = 255
        }
      }
    }
    ctx.putImageData(img, 0, 0)
  })
  oakMaterial = new T.MeshStandardMaterial({ map, roughness: 0.55, bumpMap: map, bumpScale: 0.00019 })
  return oakMaterial
}

export function textile(color: string, repeats = 1) {
  const map = painted(512, 512, (ctx) => {
    const random = sequence(78)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i++) {
      ctx.fillStyle = 'rgba(13,23,35,' + random() * 0.14 + ')'
      ctx.fillRect(i, 0, 1, 512)
      ctx.fillRect(0, i, 512, 0.65)
    }
    for (let i = 0; i < 55000; i++) {
      ctx.fillStyle = random() < 0.5 ? '#eef4ff12' : '#02041026'
      ctx.fillRect(Math.floor(random() * 512), Math.floor(random() * 512), 1, 2)
    }
    grain(ctx, 36)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeats, repeats)
  return new T.MeshStandardMaterial({ map, roughness: 0.96, bumpMap: map, bumpScale: 0.00065 })
}

// Soft occlusion at the perimeter and the spot-lit pools under each ceiling panel.
export function plaster(width: number) {
  const map = painted(768, 384, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 0, 384)
    g.addColorStop(0, '#bcb6ac')
    g.addColorStop(0.035, '#d1ccc5')
    g.addColorStop(0.48, '#e5e1d9')
    g.addColorStop(0.85, '#d9d5d1')
    g.addColorStop(1, '#bdb8b3')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 768, 384)
    for (const left of [0, 768]) {
      const shade = ctx.createLinearGradient(left, 0, left === 0 ? 65 : 703, 0)
      shade.addColorStop(0, '#34250e30')
      shade.addColorStop(1, '#34250e00')
      ctx.fillStyle = shade
      ctx.fillRect(left === 0 ? 0 : 703, 0, 65, 384)
    }
    const fixtures = width > 6 ? [168, 384, 600] : [190, 578]
    fixtures.forEach((x) => {
      const glow = ctx.createRadialGradient(x, 105, 2, x, 105, 210)
      glow.addColorStop(0, '#fffef9bf')
      glow.addColorStop(1, '#fffef900')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, 768, 384)
    })
    grain(ctx, 3)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.85 })
}

export function contactShadow() {
  const map = painted(128, 128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#080d19cf')
    gradient.addColorStop(0.34, '#080d198d')
    gradient.addColorStop(0.68, '#080d1935')
    gradient.addColorStop(1, '#080d1900')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  return new T.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    opacity: 0.66,
    toneMapped: false,
  })
}

export function forecast() {
  const map = painted(1536, 768, (c) => {
    const paint = c.createLinearGradient(0, 0, 1250, 700)
    paint.addColorStop(0, '#bd3724')
    paint.addColorStop(0.42, '#e44f31')
    paint.addColorStop(1, '#c43221')
    c.fillStyle = paint
    c.fillRect(0, 0, 1536, 768)
    c.fillStyle = '#fff9e608'
    for (const x of [160, 430, 700, 970, 1240]) c.fillRect(x, 0, 258, 691)
    const ink = '#fff8eae8'
    function label(text: string, x: number, y: number, size: number, angle: number, color = ink) {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.fillStyle = color
      c.font = size + 'px "Chalkboard SE", "Comic Sans MS", cursive'
      c.fillText(text, 0, 0)
      c.restore()
    }
    function line(points: number[]) {
      c.beginPath()
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
      c.stroke()
    }
    c.lineWidth = 6
    c.lineCap = c.lineJoin = 'round'
    c.strokeStyle = ink
    label('Growth forecast', 127, 142, 56, -0.035)
    line([115, 165, 290, 149, 482, 148])
    line([418, 205, 416, 317, 423, 591, 763, 590, 1055, 584, 1388, 593])
    line([439, 541, 631, 528, 754, 533, 871, 524, 969, 528, 1104, 518, 1210, 505, 1282, 427, 1365, 115])
    line([1329, 147, 1367, 111, 1383, 163])
    c.strokeStyle = '#fff6ba'
    label('We are here', 794, 319, 42, -0.048, '#fff6ba')
    line([1026, 310, 1075, 330, 1119, 371, 1155, 412, 1184, 462])
    line([1154, 446, 1184, 465, 1189, 431])
    c.beginPath()
    c.ellipse(1206, 509, 47, 43, 0.16, 0, Math.PI * 2)
    c.stroke()
    label('now', 1161, 649, 36, -0.07)
    label('Friday', 1323, 650, 36, -0.02)
    for (const [x, y, a, bg] of [
      [153, 227, -0.09, '#fde17c'],
      [282, 244, 0.035, '#faf2a1'],
    ] as const) {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.fillStyle = '#55170a62'
      c.fillRect(3, 7, 107, 113)
      c.fillStyle = bg
      c.fillRect(0, 0, 107, 111)
      label(y === 227 ? 'v.1' : 'v.2', 20, 69, 34, -0.17, '#304564')
      c.restore()
    }
    grain(c, 2)
  })
  return new T.MeshPhysicalMaterial({ map, roughness: 0.23, clearcoat: 0.76, clearcoatRoughness: 0.19 })
}

export function skyline() {
  const map = painted(1536, 384, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 384)
    sky.addColorStop(0, '#c9e3f4')
    sky.addColorStop(0.56, '#fffdf7')
    sky.addColorStop(1, '#9bafbd')
    c.fillStyle = sky
    c.fillRect(0, 0, 1536, 384)
    const rng = sequence(7331)
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#d2dde5', '#bacddc', '#9eb6ca'][j]
      c.beginPath()
      c.moveTo(0, 384)
      for (let x = 0; x < 1554; x += 7) {
        const y = 210 + 48 * j + 20 * Math.sin(x / 97 + j) + 12 * Math.sin(x / 31) + 6 * Math.sin(x / 17)
        c.lineTo(x, y + 7 * rng())
      }
      c.lineTo(1536, 384)
      c.fill()
    }
    for (let i = 0; i < 36; i++) {
      const x = 1536 * rng()
      const y = 252 + 132 * rng()
      const w = 20 + 67 * rng()
      c.fillStyle = ['#bbccd6', '#dae2df', '#a7bcca'][i % 3]
      c.fillRect(x, y, w, 174)
      c.fillStyle = '#7e93ad55'
      c.fillRect(x, y, 0.26 * w, 174)
      for (let j = 0; j < 12; j++) c.fillRect(x, y + 5 + j * 11, w, 5)
    }
  })
  return new T.MeshBasicMaterial({ map, toneMapped: false })
}

// A single transparent pass reflects the six light panels against the glass.
// Their virtual positions are calculated per pixel, avoiding a second scene render.
export function glassPane() {
  return new T.ShaderMaterial({
    uniforms: { panelLight: { value: 1 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 world;
      varying vec3 paneNormal;
      void main() {
        world = (modelMatrix * vec4(position,1.)).xyz;
        paneNormal = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
    fragmentShader: `
      uniform float panelLight;
      varying vec3 world;
      varying vec3 paneNormal;
      void main() {
        vec3 incident = normalize(world - cameraPosition);
        vec3 ray = reflect(incident, paneNormal);
        float distanceToPanel = max(0.,3.184-world.y) / max(ray.y,0.0001);
        vec2 p = world.xz + ray.xz * distanceToPanel;
        vec2 nearest = vec2(abs(p.x)-1.5,min(abs(p.y+2.16),min(abs(p.y-.3085),abs(p.y-2.16))));
        float delta = max(abs(nearest.x)-.272,nearest.y-.28);
        float light = 1.-smoothstep(-.03,.04,delta);
        float edge = pow(1.-clamp(dot(-incident,paneNormal),0.,1.),3.);
        float glow = 1.-smoothstep(0.,.49,delta);
        float reflection = (light * .24 + glow * .045) * panelLight;
        vec3 hue = mix(vec3(.54,.73,.80),vec3(1.),clamp(reflection*6.,0.,1.));
        gl_FragColor = vec4(hue,.052 + edge*.17 + reflection);
        #include <colorspace_fragment>
      }`,
  })
}

// One texture for the full acoustic grid lets the tile joints filter cleanly
// when the camera looks almost parallel to the ceiling.
export function acousticTiles() {
  const map = painted(1280, 1536, (c) => {
    const random = sequence(96)
    c.fillStyle = '#979994'
    c.fillRect(0, 0, 1280, 1536)
    for (let j = 0; j < 12; j++) {
      for (let i = 0; i < 10; i++) {
        c.fillStyle = '#efede6'
        c.fillRect(i * 128 + 1, j * 128 + 1, 127, 127)
        const shade = Math.floor(random() * 6)
        c.fillStyle = 'rgb(' + (221 + shade) + ',' + (219 + shade) + ',' + (213 + shade) + ')'
        c.fillRect(i * 128 + 2, j * 128 + 2, 125, 125)
      }
    }
    for (const x of [320, 960]) {
      for (const y of [320, 704, 1216]) {
        const spill = c.createRadialGradient(x, y, 16, x, y, 221)
        spill.addColorStop(0, '#fffefaca')
        spill.addColorStop(0.49, '#fffefa61')
        spill.addColorStop(1, '#fffefa00')
        c.fillStyle = spill
        c.fillRect(x - 220, y - 220, 440, 440)
      }
    }
    grain(c, 7)
  })
  return new T.MeshStandardMaterial({ map, roughness: 0.91, emissive: 0x171511 })
}
