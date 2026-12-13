import * as T from 'three'
import { painted } from '../materials'
import type { Finish, Part } from './kit'
import { glazing, reflection, polished } from './specular'
import { floorReflection, floorDeclarations, floorShader } from './floor-reflection'
import { columns, sunRows, sunShader } from './sun'
import { fieldShader } from './lightmap'

const sources = import.meta.glob<string>('../../assets/textures/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

type MapStyle = [metres: number, red: number, green: number, blue: number, bump: number, rough: number]
const mapped: Partial<Record<Finish, MapStyle>> = {
  oak: [1.95, 1.22, 1.36, 1.37, 0.46, 1.16],
  ply: [1.32, 2.05, 2.26, 2.6, 0.32, 1],
  walnut: [2.2, 0.95, 0.96, 0.94, 0.46, 1.32],
  brick: [1.72, 1.62, 1.35, 1.18, 0.84, 1.36],
  stone: [4.4, 0.86, 0.94, 1.18, 0.105, 0.65],
  tile: [2.1, 1.1, 1.13, 1.18, 0.43, 0.95],
  leather: [0.96, 1.94, 1.79, 1.97, 0.36, 1.18],
  carpet: [1.32, 0.38, 0.72, 1.24, 0.26, 1.1],
}
const pigments: Partial<Record<Finish, number>> = {
  ink: 0x24262a,
  white: 0xe9e8e2,
  steel: 0xb9bdbf,
  metal: 0x37383c,
  brass: 0xd6ab69,
  glass: 0x9abcc5,
  light: 0xfff4db,
  bulb: 0xffce82,
  ice: 0xe4f4ff,
  fern: 0x658c44,
}
export type Paint = 'matte' | 'emitter' | 'shadow' | 'alloy' | Finish
export function coating(part: Part) {
  const mat = part.mat
  if (part.shape === 'shade') return { key: 'shadow' as Paint, rgb: 0xffffff, alpha: part.ratio }
  if (typeof mat === 'number') return { key: 'matte' as Paint, rgb: mat, alpha: 1 }
  const base = typeof mat === 'string' ? mat : mat.base
  const rgb = typeof mat === 'object' ? mat.tint : (pigments[base] ?? 0xffffff)
  let key: Paint = base
  if (base === 'light' || base === 'ice' || base === 'bulb') key = 'emitter'
  if (base === 'white' || base === 'ink' || base === 'fern') key = 'matte'
  if (base === 'steel' || base === 'brass' || base === 'metal') key = 'alloy'
  return { key, rgb, alpha: 1 }
}

function faceUv(metres: number) {
  // Fit texels to each face in metres. Box instance dimensions can vary by
  // 1000x in a single draw call, from table trim to a whole floor.
  return /* glsl */ `
  #include <uv_vertex>
  #ifdef USE_INSTANCING
    vec3 sizeInMetres = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 face = abs(normal);
    vec2 faceSize = face.y > .6 ? sizeInMetres.xz : (face.z > .6 ? sizeInMetres.xy : sizeInMetres.zy);
    vec2 offset = fract(instanceMatrix[3].xz * vec2(.315,.117));
    vMapUv = faceSize * uv / ${metres.toFixed(3)} + offset;
    vNormalMapUv = vMapUv;
    vRoughnessMapUv = vMapUv;
  #endif
  `
}
export function vignette(falloff: number) {
  return painted(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let i = 0; i <= 16; i++)
      g.addColorStop(i / 16, 'rgba(255,255,255,' + Math.pow(Math.max(0, 1 - (i * i) / 256), falloff) + ')')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
  })
}
export class Palette {
  readonly mirror = floorReflection()
  private materials = new Map<Paint, T.Material>()
  private textures = new Map<string, T.Texture>()
  private loader = new T.TextureLoader()
  private waits: Promise<unknown>[] = []
  // Daylight intensity, projected sunlight, blue-hour tint and night factor.
  readonly lowSun = { value: 0 }
  readonly daylight = { value: new T.Vector4(1, 0.78, 0.02, 0) }
  private probes: T.Texture
  readonly gloss = { value: 1 }
  private ceiling: T.Texture
  readonly southDepth: T.DataTexture
  constructor(probes: T.Texture, ceiling: T.Texture, depths: Uint8Array) {
    this.southDepth = new T.DataTexture(depths, columns, sunRows, T.RedFormat)
    this.southDepth.needsUpdate = true
    this.ceiling = ceiling
    this.probes = probes
  }
  async ready() {
    await Promise.all(this.waits)
  }
  private texture(key: string, srgb = false) {
    let tex = this.textures.get(key)
    if (tex) return tex
    const url = sources['../../assets/textures/' + key + '.webp']
    if (!url) throw new Error('Missing texture ' + key)
    this.waits.push(
      new Promise((done, fail) => {
        tex = this.loader.load(url, done, undefined, fail)
      }),
    )
    if (!tex) throw new Error('Texture creation failed ' + key)
    const texture = tex as T.Texture
    if (srgb) texture.colorSpace = T.SRGBColorSpace
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    texture.anisotropy = 4
    this.textures.set(key, texture)
    return texture
  }
  material(key: Paint) {
    if (!this.materials.has(key)) {
      const material = this.create(key)
      material.name = key
      this.materials.set(key, material)
    }
    return this.materials.get(key)!
  }
  private create(key: Paint): T.Material {
    if (key === 'emitter')
      return new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.9, 1.9), toneMapped: false })
    if (key === 'shadow') {
      const m = new T.MeshBasicMaterial({
        map: vignette(1.8),
        color: 0x1a0f0d,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
      m.onBeforeCompile = (s) => {
        s.vertexShader =
          'varying float weight;\n' +
          s.vertexShader.replace('#include <color_vertex>', 'weight=instanceColor.r;')
        s.fragmentShader =
          'varying float weight;\n' +
          s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a *= weight;')
      }
      return m
    }
    if (key === 'glass') {
      const glass = new T.MeshStandardMaterial({
        roughness: 0.16,
        metalness: 0.4,
        transparent: true,
        depthWrite: false,
        opacity: 0.16,
        envMapIntensity: 2.5,
      })
      return glazing(glass, this.ceiling, this.gloss, 0.26)
    }
    const style = mapped[key as Finish]
    const mat = new T.MeshStandardMaterial({
      roughness: key === 'alloy' ? 0.38 : 0.68,
      metalness: key === 'alloy' ? 0.64 : 0,
    })
    if (style) {
      const [, r, g, b, height, roughness] = style
      mat.color.setRGB(r, g, b)
      mat.map = this.texture(key + '/color', true)
      mat.normalMap = this.texture(key + '/normal')
      mat.normalScale.set(height, height)
      mat.roughnessMap = this.texture(key + '/roughness')
      mat.roughness = roughness
    }
    mat.customProgramCacheKey = () => 'campus-' + key
    mat.onBeforeCompile = (s) => {
      s.uniforms.southDepth = { value: this.southDepth }
      s.uniforms.lowSun = this.lowSun
      s.uniforms.dayProfile = this.daylight
      s.uniforms.probes = { value: this.probes }
      s.vertexShader =
        'varying vec3 campusPosition;\n' +
        s.vertexShader.replace(
          '#include <worldpos_vertex>',
          `
        #include <worldpos_vertex>
        #ifdef USE_INSTANCING
          campusPosition = (modelMatrix * instanceMatrix * vec4(transformed,1.)).xyz;
        #else
          campusPosition = (modelMatrix * vec4(transformed,1.)).xyz;
        #endif
      `,
        )
      if (key === 'stone')
        s.fragmentShader = s.fragmentShader.replace(
          '#include <map_fragment>',
          '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.16,.15,.14),.52);',
        )
      if (style) s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', faceUv(style[0]))
      const shiny = ['stone', 'tile', 'alloy', 'oak', 'walnut'].includes(key)
      const floor = key === 'stone' || key === 'tile' || key === 'oak' || key === 'walnut'
      if (floor) Object.assign(s.uniforms, this.mirror.uniforms)
      if (shiny) {
        s.uniforms.ceiling = { value: this.ceiling }
        s.uniforms.gloss = this.gloss
      }
      s.fragmentShader =
        sunShader +
        (floor ? floorDeclarations : '') +
        (shiny ? reflection : '') +
        'varying vec3 campusPosition;\nuniform sampler2D probes;\nuniform vec4 dayProfile;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          fieldShader + (shiny ? polished : '') + (floor ? floorShader : '') + '\n#include <opaque_fragment>',
        )
    }
    return mat
  }
}
