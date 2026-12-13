import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { rise } from './kit'
import { outsideBuilding } from './layout'

const disabled = -50

// The reflector has no visible plane of its own. Its clipped view is sampled
// by only the upward faces of the polished floor. No mirror under carpet.
export function floorReflection() {
  const uniforms = {
    floorImage: { value: null as T.Texture | null },
    floorTransform: { value: new T.Matrix4() },
    mirrorY: { value: disabled },
  }
  const group = new T.Group()
  const inverse = new T.Matrix4()
  let plane: Reflector | undefined
  const last = new T.Matrix4()
  let lastFov = 0,
    lastAspect = 0,
    previous = 0
  function update(
    renderer: T.WebGLRenderer,
    scene: T.Scene,
    camera: T.PerspectiveCamera,
    enabled: boolean,
    dirty: boolean,
    dt: number,
  ) {
    const { x, y, z } = camera.position
    const floor = y > rise + 0.42 ? rise : 0
    if (
      !enabled ||
      outsideBuilding(x, z) ||
      y < floor + 0.22 ||
      y > floor + 4.1 ||
      camera.rotation.x > T.MathUtils.degToRad(camera.fov * 0.54)
    ) {
      uniforms.floorImage.value = null
      uniforms.mirrorY.value = disabled
      return
    }
    camera.updateMatrixWorld()
    previous += dt
    if (
      uniforms.floorImage.value &&
      lastFov === camera.fov &&
      lastAspect === camera.aspect &&
      last.equals(camera.matrixWorld) &&
      !dirty &&
      previous < 0.082
    )
      return
    previous = 0
    last.copy(camera.matrixWorld)
    lastFov = camera.fov
    lastAspect = camera.aspect
    const height = 384
    const width = Math.round(height * T.MathUtils.clamp(camera.aspect, 0.75, 2.2))
    if (!plane) {
      plane = new Reflector(new T.BufferGeometry(), {
        textureWidth: width,
        textureHeight: height,
        multisample: 0,
        clipBias: 0.00097,
      })
      plane.rotation.x = -Math.PI / 2
      const texture = plane.getRenderTarget().texture
      texture.generateMipmaps = true
      texture.minFilter = T.LinearMipmapLinearFilter
      texture.name = 'Polished floor'
    }
    const target = plane.getRenderTarget()
    if (width !== target.width) target.setSize(width, height)
    plane.position.y = floor + 0.037
    plane.updateMatrixWorld()
    const material = plane.material as T.ShaderMaterial
    // Unbind the old texture while writing to this attachment.
    uniforms.floorImage.value = null
    uniforms.mirrorY.value = disabled
    plane.onBeforeRender(renderer, scene, camera, plane.geometry, material, group)
    uniforms.floorTransform.value
      .copy(material.uniforms.textureMatrix.value)
      .multiply(inverse.copy(plane.matrixWorld).invert())
    uniforms.floorImage.value = target.texture
    uniforms.mirrorY.value = floor
  }
  return { uniforms, update }
}

export const floorDeclarations = /* glsl */ `
uniform sampler2D floorImage;
uniform mat4 floorTransform;
uniform float mirrorY;
`
export const floorShader = /* glsl */ `
if (abs(campusPosition.y-mirrorY)<.058 && polishN.y>.94){
  vec4 sampleAt=floorTransform*vec4(campusPosition.x,mirrorY+.037,campusPosition.z,1.);
  vec2 uv=sampleAt.xy/sampleAt.w;
  vec2 warp=polishN.xz*vec2(.068,.17);
  float mipLevel=clamp(.64+roughnessFactor*4.6+.74*sheen,1.6,4.8);
  vec3 reflected=textureLod(floorImage,clamp(uv+warp,.003,.997),mipLevel).rgb;
  float reflectance=(.07+.34*sheen)*(.36+.64*smoothFace);
  float range=1.-smoothstep(12.,26.,length(vViewPosition));
  outgoingLight=mix(outgoingLight,reflected,range*reflectance*(1.-field.a*.62));
}
`
