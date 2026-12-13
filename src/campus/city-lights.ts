import * as T from 'three'
import { halfDepth, halfWidth } from './layout'
import { randomSource } from './kit'
import { poles } from './boulevard'
import { type Lighting, between } from './skies'

// A single tile of asphalt variation. Tyre wear follows the wheel tracks,
// with less variation in the direction of travel. UVs are measured in lanes.
function asphalt(scene: T.Scene) {
  const rand = randomSource(3413)
  const side = 256
  const bytes = new Uint8Array(side * side * 4)
  for (let y = 0; y < side; y++) {
    const v = (y + 0.5) / side
    const line = Math.cos(v * Math.PI * 16)
    const wear = 0.92 + line * 0.049 - 0.061 * rand()
    for (let x = 0; x < side; x++) {
      const stain = Math.sin(y * 0.087 + Math.cos(x * 0.0736)) * Math.cos(x * 0.049)
      const c = Math.min(255, Math.round(221 * wear + 10 * stain + 43 * (rand() - 0.5)))
      const i = (y * side + x) * 4
      bytes[i] = bytes[i + 1] = bytes[i + 2] = c
      bytes[i + 3] = 255
    }
  }
  const map = new T.DataTexture(bytes, side, side)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.wrapS = T.RepeatWrapping
  map.anisotropy = 4
  map.needsUpdate = true
  const material = new T.MeshBasicMaterial({ map })
  const xyz: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 4; i++) {
    const alongX = i % 2 === 0
    const half = alongX ? 146 : halfDepth + 9.6
    const radial = alongX ? halfDepth : halfWidth
    const first = xyz.length / 3
    for (const outer of [0, 1]) {
      for (const sign of [-1, 1]) {
        const p = new T.Vector3(half * sign, -0.18, radial + 9.6 + 10.8 * outer)
        p.applyAxisAngle(new T.Vector3(0, 1, 0), (i * Math.PI) / 2)
        xyz.push(p.x, p.y, p.z)
        uv.push((half * sign) / 13.427, outer)
      }
    }
    indices.push(first, first + 2, first + 1, first + 1, first + 2, first + 3)
  }
  const road = new T.BufferGeometry()
  road.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  road.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  road.setIndex(indices)
  scene.add(new T.Mesh(road, material))
  const surface = {
    day: [0.305, 0.343, 0.381],
    sunset: [0.326, 0.288, 0.272],
    rain: [0.123, 0.156, 0.197],
    night: [0.064, 0.081, 0.106],
  }
  const other = new T.Color()
  return (mode: Lighting) => {
    const [r, g, b] = surface[mode.from]
    const [x, y, z] = surface[mode.to]
    material.color.setRGB(r, g, b).lerp(other.setRGB(x, y, z), mode.alpha)
  }
}

// Lamp halos, warm pools of light and wet streaks share one draw. All are
// depth tested, including the reflections, so they stop at the stone kerb.
export function streetLights(scene: T.Scene) {
  const road = asphalt(scene)
  const lamps: T.Vector3[] = []
  const park: T.Vector3[] = []
  for (const side of [-1, 1]) {
    for (const x of [-12.357, -3.639, 3.639, 12.357]) {
      park.push(new T.Vector3(x, 2.853, side * (halfDepth + 23.202)))
    }
  }
  const up = new T.Vector3(0, 1, 0)
  for (let i = 0; i < 4; i++) {
    const front = i % 2 === 0
    const curb = front ? halfDepth : halfWidth
    for (const { x, z } of poles(front ? halfWidth : halfDepth, i === 0)) {
      for (const side of [-1, 1]) {
        const point = new T.Vector3(x + side * 1.586, 6.076, z + curb)
        lamps.push(point.applyAxisAngle(up, (i * Math.PI) / 2))
      }
    }
  }
  const geometry = new T.InstancedBufferGeometry()
  const plane = new T.PlaneGeometry(2, 2)
  geometry.setAttribute('position', plane.getAttribute('position'))
  geometry.setIndex(plane.index)
  const limit = 448
  const origin = new T.InstancedBufferAttribute(new Float32Array(4 * limit), 4).setUsage(T.DynamicDrawUsage)
  const radiance = new T.InstancedBufferAttribute(new Float32Array(4 * limit), 4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('origin', origin)
  geometry.setAttribute('radiance', radiance)
  const seconds = { value: 0 }
  const material = new T.ShaderMaterial({
    uniforms: { seconds },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec4 origin,radiance;
      varying vec2 local;
      varying vec3 light;
      varying float form;
      void main(){
        vec4 mv=viewMatrix*vec4(origin.xyz,1.);
        local=position.xy;
        form=radiance.w;
        light=radiance.rgb;
        if(form<.5){
          mv.xy+=position.xy*origin.w;
        }else{
          vec2 toward=normalize(cameraPosition.xz-origin.xz);
          vec2 across=vec2(toward.y,-toward.x);
          float width=form>1.5?.129:1.;
          vec2 p=origin.xz+origin.w*(across*position.x*width+toward*position.y);
          mv=viewMatrix*vec4(p.x,origin.y,p.y,1.);
        }
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec2 local;
      varying vec3 light;
      varying float form;
      uniform float seconds;
      void main(){
        float r=dot(local,local);
        if(r>1.)discard;
        float falloff=1.-r;
        float mask=falloff*falloff;
        if(form<.5){
          mask*=.19*exp(-r*3.)+.82*exp(-r*103.);
        }else if(form>1.5){
          float line=local.y*112.;
          float ripples=.36*sin(line+.81*seconds)+.14*sin(line*3.91-seconds);
          mask*=.31+.62*exp(-7.*pow(abs(local.x+ripples),2.));
        }
        gl_FragColor=vec4(light,mask);
      }`,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  scene.add(mesh)
  const gold = [1, 0.714, 0.354],
    white = [0.754, 0.891, 1],
    red = [1, 0.122, 0.039]
  const intensity = { day: 0, sunset: 0.332, rain: 0.688, night: 1 }
  let count = 0,
    power = 0,
    wet = false
  function glow(x: number, y: number, z: number, size: number, shape: number, rgb: number[], gain: number) {
    if (count >= limit) return
    const k = power * gain
    origin.setXYZW(count, x, y, z, size)
    radiance.setXYZW(count, rgb[0] * k, rgb[1] * k, rgb[2] * k, shape)
    count++
  }
  function start(dt: number, eye: T.Vector3, mode: Lighting) {
    count = 0
    road(mode)
    seconds.value += dt
    power = between(mode, intensity)
    wet = mode.from === 'rain'
    mesh.visible = power > 0
    if (!mesh.visible) return
    for (const lamp of lamps) {
      const dist = lamp.distanceToSquared(eye)
      if (dist > 49 * 49) continue
      const strength = Math.min(1, (49 * 49 - dist) / 1240)
      const { x, y, z } = lamp
      glow(x, y, z, 1.507, 0, gold, 1.172 * strength)
      glow(x, -0.015, z, 5.77, 1, gold, 0.24 * strength)
      if (wet) glow(x, -0.009, z, 6.374, 2, gold, 0.784 * strength)
    }
    for (const lamp of park) {
      const d = lamp.distanceToSquared(eye)
      if (d > 52 * 52) continue
      const t = Math.min(1, (52 * 52 - d) / 1156)
      glow(lamp.x, lamp.y, lamp.z, 1.496, 0, gold, t * 0.948)
      glow(lamp.x, 0.012, lamp.z, 4.194, 1, gold, 0.254 * t)
      if (wet) glow(lamp.x, 0.012, lamp.z, 3.97, 2, gold, 0.449 * t)
    }
    // Two low uplights on the apple sculpture across from the lobby.
    for (const x of [-1.573, 1.573]) {
      glow(x, 0.031, 66.562, 2.586, 1, gold, 0.318)
      glow(x, 0.251, 66.671, 0.493, 0, white, 0.741)
      glow(x * 0.214, 1.261, 66.995, 1.171, 0, red, 0.228)
    }
  }
  function headlights(point: T.Vector3, yaw: number, bus: boolean, distanceSq: number) {
    if (!mesh.visible) return
    const visibility = Math.min(1, (45 * 45 - distanceSq) / 1125)
    const dx = Math.sin(yaw),
      dz = Math.cos(yaw)
    const half = bus ? 5.427 : 2.208
    for (const sign of [-1, 1]) {
      const x = point.x + sign * dx * half,
        z = point.z + sign * dz * half
      const hue = sign > 0 ? white : red
      const gap = bus ? 0.906 : 0.613
      for (const side of [-gap, gap]) {
        glow(x + side * dz, point.y + 0.726, z - side * dx, 0.624, 0, hue, 1.027 * visibility)
        if (wet) glow(x + side * dz, point.y + 0.027, z - side * dx, 2.088, 2, hue, 0.489 * visibility)
      }
      glow(
        x + sign * dx,
        point.y + 0.032,
        z + sign * dz,
        sign === 1 ? 2.861 : 1.563,
        1,
        hue,
        (sign === 1 ? 0.239 : 0.106) * visibility,
      )
    }
  }
  function finish() {
    geometry.instanceCount = count
    if (count === 0) return
    origin.needsUpdate = radiance.needsUpdate = true
  }
  return { start, headlights, finish }
}
