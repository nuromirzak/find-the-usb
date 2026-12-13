import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js'
import { N8AOPass } from 'n8ao'
import { officeDisplays } from './screens-renderer'
import { buildCampus } from './batches'
import { dustInLight } from './motes'
import { wetWalk } from './puddles'
import { weather } from './weather'
import { traffic } from './traffic'
import { movingStairs } from './transport'
import { rise, type Drawing } from './kit'
import { almatyTowers } from './towers'
import { skyline } from './skyline'
import { type Atmosphere, type Lighting, between, lighting, profiles, presets } from './skies'

export type Quality = 'eco' | 'balanced' | 'high'
export interface Graphics {
  atmosphere: Atmosphere
  quality: Quality
  shadows: boolean
  resolution: number
  exposure: number
  occlusion: boolean
}
export const standard: Graphics = {
  atmosphere: 'day',
  quality: 'balanced',
  shadows: true,
  resolution: 1,
  exposure: 1,
  occlusion: true,
}

function sunshine(renderer: T.WebGLRenderer, scene: T.Scene) {
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(room, 0.035).texture
  scene.environmentIntensity = 0.43
  pmrem.dispose()
  room.dispose()

  const key = new T.DirectionalLight(0xffe5bc, 1.72)
  key.castShadow = true
  key.shadow.autoUpdate = false
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.normalBias = 0.016
  key.shadow.bias = -0.00013
  Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 44 })
  key.shadow.camera.updateProjectionMatrix()
  const ambient = new T.HemisphereLight(0xfff9ed, 0xc7d5f3, 1.35)
  const bounce = new T.DirectionalLight(0xc0d7ff, 0.41)
  bounce.position.set(8, 3, -7)
  scene.add(ambient, key, key.target, bounce)
  // The key emulates an indoor light rig. Omit geometry on the other
  // story so a desk above cannot cast a moving shadow in the downstairs café.
  const floorUniform = { value: 0 }
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  depth.onBeforeCompile = (shader) => {
    shader.uniforms.floorY = floorUniform
    shader.vertexShader =
      'varying float shadowHeight;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      #ifdef USE_INSTANCING
        shadowHeight=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;
      #else
        shadowHeight=(modelMatrix*vec4(transformed,1.)).y;
      #endif`,
      )
    shader.fragmentShader =
      'varying float shadowHeight;\nuniform float floorY;\n' +
      shader.fragmentShader.replace(
        'void main() {',
        'void main() { if(shadowHeight>floorY+5.31 || shadowHeight<floorY-.15) discard;',
      )
  }
  scene.traverse((obj) => {
    if (obj.castShadow) obj.customDepthMaterial = depth
  })
  const previous = new T.Vector3(1e3, 1e3, 1e3)
  const target = new T.Vector3()
  function move(eye: T.Vector3, dirty: boolean) {
    const floor = eye.y > rise + 0.42 ? rise : 0
    target.set(Math.round(eye.x * 1.5) / 1.5, floor + 1.5, Math.round(eye.z * 1.5) / 1.5)
    if (!dirty && previous.equals(target)) return
    floorUniform.value = floor
    previous.copy(target)
    key.shadow.needsUpdate = true
    key.target.position.copy(target)
    key.position.copy(target).add(new T.Vector3(-8.5, 15, 6.1))
    renderer.shadowMap.needsUpdate = true
  }
  const other = new T.Color()
  function change(mode: Lighting) {
    const preset = profiles(mode)
    key.color.set(presets[mode.from].key).lerp(other.set(presets[mode.to].key), mode.alpha)
    ambient.intensity = 1.35 - 0.12 * preset.rain - 0.25 * preset.night
    bounce.intensity = 0.41 + 0.19 * preset.cool
    key.intensity = 1.72 - 0.15 * preset.rain - 0.16 * preset.night
    scene.environmentIntensity = 0.43 - 0.071 * preset.night
  }
  return { move, change }
}

function ambientOcclusion(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const size = renderer.getDrawingBufferSize(new T.Vector2())
  const composer = new EffectComposer(renderer)
  const ao = new N8AOPass(scene, camera, size.x, size.y)
  ao.autoDetectTransparency = false
  ao.setQualityMode('Low')
  Object.assign(ao.configuration, {
    halfRes: true,
    aoRadius: 0.72,
    distanceFalloff: 0.68,
    intensity: 3.1,
    gammaCorrection: false,
    transparencyAware: false,
    depthMips: false,
  })
  const fxaa = new ShaderPass(FXAAShader)
  composer.addPass(ao)
  composer.addPass(new OutputPass())
  composer.addPass(fxaa)
  return {
    render: () => composer.render(),
    resize(quality: Quality) {
      renderer.getDrawingBufferSize(size)
      composer.setPixelRatio(1)
      composer.setSize(size.x, size.y)
      ao.setQualityMode(quality === 'high' ? 'Medium' : 'Performance')
      fxaa.uniforms.resolution.value.set(1 / size.x, 1 / size.y)
    },
  }
}

export async function drawWorld(
  canvas: HTMLCanvasElement,
  drawings: Drawing[],
  options: Graphics = standard,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.NeutralToneMapping
  renderer.info.autoReset = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(68, 1, 0.035, 200)
  camera.rotation.order = 'YXZ'
  const background = skyline(scene)
  scene.background = new T.Color(0xcfdfed)
  const fog = new T.Fog(0xa59e93, 17, 52)
  scene.fog = fog
  const campus = buildCampus(scene, drawings)
  officeDisplays(scene, drawings)
  const air = dustInLight(scene, campus.palette)
  const tower = almatyTowers(scene, campus.palette.daylight)
  const belt = movingStairs(scene)
  const passers = traffic(scene)
  const rainfall = weather(scene)
  const sidewalk = wetWalk(scene)
  const illumination = sunshine(renderer, scene)
  let settings = { ...options }
  let effects: ReturnType<typeof ambientOcclusion> | undefined
  let range = 48
  const floatSupport = renderer.extensions.has('EXT_color_buffer_float')
  function occlusion() {
    return settings.quality !== 'eco' && settings.occlusion && floatSupport
  }
  function resize(width = innerWidth, height = innerHeight) {
    const { quality, resolution } = settings
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const limit = quality === 'eco' ? 960000 : quality === 'balanced' ? 1700000 : 3000000
    const ratio = Math.min(devicePixelRatio, Math.sqrt(limit / (width * height))) * resolution
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    if (occlusion()) {
      effects ??= ambientOcclusion(renderer, scene, camera)
      effects.resize(quality)
    }
  }
  const hazeTint = new T.Color()
  let cycleStep = -1
  function setLighting(mode: Lighting) {
    background.change(mode)
    illumination.change(mode)
    const { outside, direct, cool, night } = profiles(mode)
    campus.palette.lowSun.value = between(mode, { day: 0, sunset: 1, night: 1, rain: 0 })
    campus.palette.daylight.value.set(outside, direct, cool, night)
    fog.color.set(presets[mode.from].haze).lerp(hazeTint.set(presets[mode.to].haze), mode.alpha)
  }
  function configure(value: Graphics) {
    settings = { ...value }
    const sky = value.atmosphere
    rainfall.set(sky === 'rain' ? 1 : 0)
    sidewalk.set(floatSupport && sky === 'rain' && value.quality !== 'eco', value.quality === 'high')
    cycleStep = -1
    setLighting(lighting(sky, 0))
    campus.palette.gloss.value = value.quality === 'eco' ? 0 : value.quality === 'high' ? 1.1 : 1
    renderer.toneMappingExposure = value.exposure
    renderer.shadowMap.enabled = value.shadows
    renderer.shadowMap.needsUpdate = true
    range = value.quality === 'high' ? 65 : value.quality === 'balanced' ? 50 : 34
    fog.near = range * 0.45
    fog.far = range + 1
    resize()
  }
  function render(dt = 0, dirty = false, elapsedMs = 0) {
    renderer.info.reset()
    if (settings.atmosphere === 'cycle') {
      const step = Math.floor(elapsedMs / 100)
      if (step !== cycleStep) {
        setLighting(lighting('cycle', step * 100))
        cycleStep = step
      }
    }
    campus.update(camera, range, dirty)
    air(dt, camera.position, settings.quality !== 'eco')
    tower(camera.position)
    belt(dt, camera.position)
    passers(dt, camera.position)
    rainfall.update(dt, camera)
    sidewalk.update(dt, camera)
    illumination.move(camera.position, dirty)
    campus.palette.mirror.update(
      renderer,
      scene,
      camera,
      floatSupport && settings.quality === 'high',
      dirty,
      dt,
    )
    if (occlusion()) effects!.render()
    else renderer.render(scene, camera)
  }
  configure(options)
  await Promise.all([campus.ready, background.ready])
  return { scene, camera, renderer, render, configure, resize, palette: campus.palette, occlusion }
}
