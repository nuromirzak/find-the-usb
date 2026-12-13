import * as T from 'three'
import { randomSource, rise } from './kit'
import { halfWidth, halfDepth } from './layout'

// All positions are local to one facade. As in shell.ts, +Z points into the
// room and the two horizontal rows stop at the sill, transom and upper frame.
function panes(width: number, bays: number, entrance: boolean, seed: number) {
  const span = width / bays
  const positions: number[] = []
  const coords: number[] = []
  const random = randomSource(seed)
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * span - width / 2
    const left = x - span / 2 + 0.055,
      right = x + span / 2 - 0.055
    for (const level of [0, 1]) {
      const door = entrance && level === 0 && Math.abs(x) < 3
      if (!door && i % 9 < 2) continue
      for (const [base, top] of [
        [0.455, 2.72],
        [2.78, 3.74],
      ]) {
        if (door && base < 1) continue
        const u = random() * 39,
          v = random() * 34
        const vertex = (x: number, y: number) => {
          positions.push(x, level * rise + y, -0.018)
          coords.push(u + x - left, v + top - y)
        }
        vertex(left, base)
        vertex(right, base)
        vertex(right, top)
        vertex(left, base)
        vertex(right, top)
        vertex(left, top)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  return geometry
}

const perMetre = 214
function showers(width: number, seed: number) {
  const random = randomSource(seed)
  const count = width * perMetre
  const positions = new Float32Array(count * 6)
  const drops = new Float32Array(count * 8)
  for (let i = 0; i < count; i++) {
    // Along-wall sorting lets us draw only a nearby slice of the storm.
    const x = (i + random()) / perMetre - width / 2
    const y = random(),
      z = -0.28 - random() * 14.2
    const speed = 5.2 + random() * 3.65
    const exposure = 0.007 + random() * 0.008
    const density = random()
    for (let tail = 0; tail < 2; tail++) {
      const n = i * 2 + tail
      positions[n * 3] = x
      positions[n * 3 + 1] = y
      positions[n * 3 + 2] = z
      drops[n * 4] = speed
      drops[n * 4 + 1] = exposure
      drops[n * 4 + 2] = density
      drops[n * 4 + 3] = tail
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('drop', new T.BufferAttribute(drops, 4))
  return geometry
}

const streaks = {
  vertexShader: /* glsl */ `
    attribute vec4 drop;
    uniform float elapsed;
    uniform float intensity;
    varying float light;

    void main() {
      float speed = drop.x;
      float tail = drop.w;
      float fall = 11.6 * fract(position.y + elapsed * (speed / 11.6)) - tail * speed * drop.y;
      vec2 gust = vec2(.108, .071) + .015 * sin(.64 * elapsed);
      float wind = dot(gust, modelMatrix[0].xz);
      vec3 p = vec3(position.x + fall * wind, 11.4 - fall, position.z);
      vec4 eye = modelViewMatrix * vec4(p, 1.);
      float fade = smoothstep(.212,1.376,length(eye.xyz)) * (1. - smoothstep(6., 23., length(eye.xyz)));
      float activeDrop = smoothstep(drop.z, drop.z + 0.17, intensity);
      light = activeDrop * fade * (0.216 + 0.154 * drop.z) * (1. - 0.78 * tail);
      vec3 point=(modelMatrix*vec4(p,1.)).xyz;
      if (p.y < 0. || (p.y<3.62 && abs(point.x)<3.246 && point.z>37.5 && point.z<40.68)) light = 0.;
      gl_Position = projectionMatrix * eye;
    }
  `,
  fragmentShader: /* glsl */ `
    varying float light;

    void main() {
      gl_FragColor = vec4(0.69, 0.84, 1., light);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

// The glass uses analytical highlights. Its colour is blended before the
// existing Fresnel glass pass, so it needs no screen copy or second camera.
const water = {
  vertexShader: /* glsl */ `
    varying vec2 sheet;
    varying vec3 eye;

    void main() {
      sheet = uv;
      vec4 view = modelViewMatrix * vec4(position, 1.);
      eye = view.xyz;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragmentShader: /* glsl */ `
    varying vec2 sheet;
    varying vec3 eye;
    uniform float elapsed;
    uniform float intensity;

    vec4 hash(vec2 id) {
      vec4 q = fract(id.xyxy * vec4(.1031, .11369, .13787, .09987));
      q += dot(q, q.wzxy + 31.77);
      return fract((q.xxyz + q.yzzw) * q.zywx);
    }

    // Each bead has a dark meniscus, a curved lower caustic and a small
    // highlight. Return weighted amounts of shade and light for compositing.
    vec2 bead(vec2 normal, float pixel, float density) {
      float r = dot(normal, normal);
      float edge = clamp(pixel, .055, .79);
      float mask = 1. - smoothstep(1. - edge, 1. + edge, r);
      if (mask * density < .001) return vec2(0.);
      vec2 gleam = normal - vec2(-.29, -.52);
      float shine = 1. - smoothstep(.006, .096 + edge * .08, dot(gleam, gleam));
      float arc = normal.y + .28 * normal.x * normal.x;
      float focus = smoothstep(.12, .7, arc) * (1. - smoothstep(.69, 1.1, r));
      float rim = smoothstep(.55, 1.05, r);
      float shadow = .23 + .38 * rim + .14 * (1. - smoothstep(-.5, .18, normal.y));
      return vec2(shadow, .66 * shine + .51 * focus) * mask * density;
    }

    vec2 spray(vec2 point, float pixel, float wet) {
      vec4 seed = hash(floor(point));
      // Pinned beads gradually collect more water. A fresh impact replaces
      // a fading bead after a different interval in each cell.
      float age = fract(seed.y + seed.x + elapsed * (.024 + .044 * seed.x));
      float radius = (.049 + .12 * seed.z * seed.z) * (.81 + .19 * age);
      vec2 d = fract(point) - .5 + (seed.xy - .5) * .54;
      d.y *= .96 - .16 * seed.x;
      d.x *= 1. - .22 * seed.z * clamp(d.y / radius, -1., 1.);
      d.x += d.y * (seed.y - .5) * .27;
      float fill = smoothstep(seed.w, seed.w + .13, wet)
                   * smoothstep(0., .014, age) * (1. - smoothstep(.89, 1., age));
      return bead(d / radius, pixel / radius, fill * min(1., radius / pixel));
    }

    void main() {
      float fade = 1. - smoothstep(1.65, 8., length(eye));
      float pixel = max(.00015, length(fwidth(sheet)) * .71);
      if (fade < .001) discard;

      // A rivulet pauses before starting to slide. Its path is tied to the
      // pane, so the narrow wet trail stays in place behind the moving head.
      float lane = sheet.x * 6.7;
      vec4 randomLane = hash(vec2(floor(lane), 23.5));
      float velocity = .023 + .081 * randomLane.w;
      float flow = elapsed * velocity;
      float distanceFallen = flow - .026 * sin(flow * 36. + randomLane.z * 32.);
      float period = .61 + randomLane.x * .79;
      float path = (sheet.y - distanceFallen) / period;
      vec4 seed = hash(vec2(floor(lane), floor(path)));
      float offset = (fract(path) - .68) * period;
      float centre = .5 + .64 * (seed.x - .5)
                     + .034 * sin(sheet.y * 19. + randomLane.y * 9.)
                     + .01 * sin(sheet.y * 55. + randomLane.y);
      float dx = (fract(lane) - centre) / 6.7;
      float radius = .003 + .0043 * seed.y;
      float present = smoothstep(seed.z, seed.z + .23, intensity);
      vec2 n = vec2(dx, offset * (.56 + .23 * seed.w)) / radius;
      n.x *= 1. - .32 * clamp(n.y, -1., 1.);
      vec2 runoff = bead(n, pixel / radius, present);
      float wake = smoothstep(-.38, -.014, offset) * (1. - smoothstep(-.007, 0., offset)) * present;
      float width = radius * (.147 + .28 * wake + .06 * sin(sheet.y * 97.));
      float trail = wake * (1. - smoothstep(width, width + pixel, abs(dx)));
      trail *= min(1., width * 1.7 / pixel);
      float swept = wake * (1. - smoothstep(radius, radius * 1.8, abs(dx)));

      vec2 pinned = spray(sheet * 19., pixel * 19., intensity * .51);
      pinned += spray(sheet * 52., pixel * 52., intensity * .52) * .67;
      vec2 coating = pinned * (1. - swept) + runoff;
      coating += vec2(.14, .09 + .12 * smoothstep(-width, width, dx)) * trail;
      float haze = intensity * .084;
      float opacity = haze + coating.x + coating.y;
      vec3 light = vec3(.14, .2, .26) * haze + vec3(.008, .019, .032) * coating.x
                 + vec3(.96, 1.19, 1.42) * coating.y;
      gl_FragColor = vec4(light / max(opacity, .0001), min(.88, opacity) * fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

export function weather(scene: T.Scene) {
  const uniforms = { elapsed: { value: 0 }, intensity: { value: 0 } }
  const common = { uniforms, transparent: true, depthWrite: false }
  const glass = new T.ShaderMaterial({ ...water, ...common })
  const outside = new T.ShaderMaterial({ ...streaks, ...common })
  const root = new T.Group()
  root.name = 'Weather'
  root.visible = false
  scene.add(root)

  function facade(x: number, z: number, yaw: number, width: number, bays: number, seed: number) {
    const face = new T.Group()
    face.position.set(x, 0, z)
    face.rotation.y = yaw
    const drops = new T.Mesh(panes(width, bays, z > 0, seed), glass)
    const rain = new T.LineSegments(showers(width, seed + 1), outside)
    drops.name = 'Weather / glass'
    rain.name = 'Weather / rain'
    rain.frustumCulled = false
    rain.renderOrder = -1
    face.add(rain, drops)
    root.add(face)
    return { face, drops, rain, width, sin: Math.sin(yaw), cos: Math.cos(yaw) }
  }

  const sides: ReturnType<typeof facade>[] = []
  const direction = new T.Vector3()
  function set(intensity: number) {
    const amount = Number.isFinite(intensity) ? T.MathUtils.clamp(intensity, 0, 1) : 0
    uniforms.intensity.value = amount
    root.visible = amount > 0
    if (root.visible && !sides.length) {
      sides.push(
        facade(0, -halfDepth, 0, halfWidth * 2, 48, 780),
        facade(0, halfDepth, Math.PI, halfWidth * 2, 48, 822),
        facade(-halfWidth, 0, Math.PI / 2, halfDepth * 2, 32, 240),
        facade(halfWidth, 0, -Math.PI / 2, halfDepth * 2, 32, 170),
      )
    }
  }

  function update(dt: number, camera: T.PerspectiveCamera) {
    if (!root.visible) return
    uniforms.elapsed.value += dt
    camera.getWorldDirection(direction)
    const diagonal = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * Math.hypot(1, camera.aspect)
    const margin = Math.sin(Math.atan(diagonal)) + 0.04
    for (const { face, drops, rain, width, sin, cos } of sides) {
      const dx = camera.position.x - face.position.x
      const dz = camera.position.z - face.position.z
      const distance = dx * sin + dz * cos
      const facing = direction.x * sin + direction.z * cos
      face.visible = distance < 23 && (distance < 0 || facing < margin)
      if (!face.visible) continue
      drops.visible = distance < 8
      const centre = dx * cos - dz * sin + width / 2
      const first = T.MathUtils.clamp(Math.floor(centre - 25), 0, width)
      const end = T.MathUtils.clamp(Math.ceil(centre + 25), 0, width)
      rain.geometry.setDrawRange(first * perMetre * 2, (end - first) * perMetre * 2)
    }
  }
  return { set, update }
}
