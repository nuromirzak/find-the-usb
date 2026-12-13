import * as T from 'three'
import { halfDepth, halfWidth, outsideBuilding, pavementY } from '../campus/layout.ts'
import type { Walker } from '../campus/navigation.ts'

const capacity = 22
const lifetime = 11
type Gait = Pick<Walker, 'x' | 'y' | 'z' | 'yaw' | 'walking' | 'grounded' | 'onStairs' | 'speed'>
type Print = {
  x: number
  y: number
  z: number
  yaw: number
  side: number
  age: number
  strength: number
  opacity: number
}

// This part of the simulation needs no canvas or WebGL context.
export class WetSteps {
  readonly marks: Print[] = []
  private x = NaN
  private z = NaN
  private distance = 0
  private side = -1
  private water = 0

  reset() {
    this.marks.length = 0
    this.x = this.z = NaN
    this.distance = this.water = 0
    this.side = -1
  }

  update(player: Gait, dt: number, rain: boolean) {
    if (!rain) return this.reset()
    for (const print of this.marks) {
      print.age += dt
      const remaining = Math.max(0, 1 - print.age / lifetime)
      print.opacity = print.strength * remaining * (0.6 + 0.4 * remaining)
    }
    while (this.marks[0]?.age >= lifetime) this.marks.shift()

    const { x, y, z, yaw } = player
    const moved = Math.hypot(x - this.x, z - this.z)
    this.x = x
    this.z = z
    if (moved > 1.2 || player.onStairs || Math.abs(y) > 0.05) {
      this.distance = this.water = 0
      return
    }
    const outside = outsideBuilding(x, z)
    const inEntry = Math.abs(x) < 4.7 && z > 29.5
    if (outside && player.grounded) this.water = 1
    else this.water = inEntry ? Math.max(0, this.water - dt * 0.06) : 0
    if (!player.grounded || !player.walking || !(moved > 0) || this.water < 0.13) return

    // Stay clear of the facade trim, brass threshold and absorbent entrance mat.
    const beyondTrim = Math.abs(x) > halfWidth + 0.5 || Math.abs(z) > halfDepth + 0.5
    if (outside ? !beyondTrim : !inEntry || z > 34.37) return

    this.distance += moved
    const stride = player.speed > 3.6 ? 1.42 : 0.97
    if (this.distance < stride) return
    this.distance %= stride
    const offset = this.side * 0.095
    const strength = outside ? 0.62 : this.water * 0.65
    if (this.marks.length === capacity) this.marks.shift()
    this.marks.push({
      x: x + Math.cos(yaw) * offset,
      y: outside ? pavementY + 0.008 : 0.005,
      z: z - Math.sin(yaw) * offset,
      yaw: yaw - this.side * 0.064,
      side: this.side,
      age: 0,
      strength,
      opacity: strength,
    })
    this.side *= -1
    if (!outside) this.water = Math.max(0, this.water - 0.24)
  }
}

function soleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const c = canvas.getContext('2d')!
  c.fillStyle = '#fff'
  c.shadowBlur = 3
  c.shadowColor = '#fff'
  c.beginPath()
  c.moveTo(37, 135)
  c.bezierCurveTo(31, 109, 14, 98, 16, 62)
  c.bezierCurveTo(19, -11, 96, -7, 111, 57)
  c.bezierCurveTo(119, 99, 96, 137, 92, 154)
  c.bezierCurveTo(65, 150, 45, 146, 37, 135)
  c.closePath()
  c.moveTo(36, 167)
  c.bezierCurveTo(55, 161, 75, 170, 93, 175)
  c.bezierCurveTo(109, 265, 24, 271, 33, 195)
  c.closePath()
  c.fill()
  c.shadowBlur = 0
  c.globalCompositeOperation = 'destination-out'
  c.strokeStyle = 'rgba(0,0,0,.74)'
  c.lineWidth = 4
  for (let i = 12; i < 255; i += 15) {
    c.beginPath()
    c.moveTo(10, i)
    c.lineTo(62, i + 13)
    c.lineTo(121, i)
    c.stroke()
  }
  // Broken patches of water in the tread, independent of the game's RNG.
  for (let i = 1; i <= 420; i++) {
    c.fillRect((i * 83.5) % 128, (i * i * 1.31) % 256, 1 + (i % 4), 1 + (i % 3))
  }
  return new T.CanvasTexture(canvas)
}

export function footprints(scene: T.Scene) {
  const trail = new WetSteps()
  const geometry = new T.PlaneGeometry(0.154, 0.332).rotateX(-Math.PI / 2)
  const attributes = new T.InstancedBufferAttribute(new Float32Array(capacity * 2), 2)
  attributes.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('imprint', attributes)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { sole: { value: soleTexture() } },
    vertexShader: `
      attribute vec2 imprint;
      varying vec3 stamp;
      void main(){
        stamp = vec3(imprint.x < 0.0 ? 1.0 - uv.x : uv.x, uv.y, imprint.y);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D sole;
      varying vec3 stamp;
      void main(){
        gl_FragColor = vec4(0.006, 0.011, 0.016, texture2D(sole, stamp.xy).a * stamp.z);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.InstancedMesh(geometry, material, capacity)
  const matrix = new T.Matrix4()
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.count = 0
  // The rain reflector is drawn at -4. Keep the tread below glass and HUD.
  mesh.renderOrder = 0
  scene.add(mesh)
  return {
    reset() {
      trail.reset()
      mesh.count = 0
      mesh.visible = false
    },
    update(player: Walker, dt: number, rain: boolean) {
      trail.update(player, dt, rain)
      mesh.count = trail.marks.length
      mesh.visible = mesh.count > 0
      if (!mesh.visible) return
      for (let i = 0; i < mesh.count; i++) {
        const p = trail.marks[i]
        mesh.setMatrixAt(i, matrix.makeRotationY(p.yaw).setPosition(p.x, p.y, p.z))
        attributes.setXY(i, p.side, p.opacity)
      }
      attributes.needsUpdate = true
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
