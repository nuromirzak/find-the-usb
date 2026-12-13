import * as T from 'three'
import { rise, type Drawing } from './kit'

// The light field is diffuse. This smaller ceiling plan retains the shape and
// orientation of the fittings for view-dependent highlights. One atlas for
// both floors avoids rendering the world again for every glass partition.
const plans = new WeakMap<Drawing[], T.Texture>()
export function ceilingPlan(drawings: Drawing[]) {
  const prior = plans.get(drawings)
  if (prior) return prior
  const plan = document.createElement('canvas')
  const scale = 12
  plan.width = 120 * scale
  plan.height = 160 * scale
  const ctx = plan.getContext('2d', { alpha: false })!
  ctx.fillStyle = 'black'
  ctx.fillRect(0, 0, plan.width, plan.height)
  ctx.globalCompositeOperation = 'lighter'
  ctx.scale(scale, scale)
  for (const drawing of drawings)
    for (const p of drawing.parts) {
      const surface = p.mat
      if (typeof surface === 'number') continue
      const name = typeof surface === 'string' ? surface : surface.base
      if (name !== 'light' && name !== 'ice' && name !== 'bulb') continue
      const floor = p.y >= rise ? 1 : 0
      const y = p.y - floor * rise
      if (y < 2.21 || y > 5.15 || Math.abs(p.x) > 57 || Math.abs(p.z) > 37.5) continue
      const tube = p.h > 0.55 && p.w < 0.128 && p.d < 0.128
      const w = Math.max(tube ? 0.162 : 0.105, p.w),
        d = Math.max(tube ? 0.39 : 0.105, p.d)
      const color =
        typeof surface === 'object'
          ? surface.tint
          : name === 'ice'
            ? 0xc3e5ff
            : name === 'bulb'
              ? 0xff9e42
              : 0xffda9c
      ctx.save()
      ctx.fillStyle = '#' + color.toString(16).padStart(6, '0')
      ctx.translate(60 + p.x, 40 + p.z + floor * 80)
      ctx.rotate(-p.yaw)
      for (const pad of [0.42, 0.19, 0.066, 0]) {
        ctx.globalAlpha = pad > 0.4 ? 0.034 : pad > 0.18 ? 0.08 : pad > 0 ? 0.21 : 0.68
        ctx.fillRect(-w * 0.5 - pad, -d * 0.5 - pad, w + 2 * pad, d + 2 * pad)
      }
      ctx.restore()
    }
  const texture = new T.CanvasTexture(plan)
  texture.flipY = false
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.generateMipmaps = true
  texture.name = 'Ceiling radiance'
  plans.set(drawings, texture)
  return texture
}

// Trace a ray in world space to the ceiling of the current floor. Distance
// attenuation limits virtual travel through walls. Mip level follows the
// projected cone of the lobe, which softens painted and brushed surfaces.
export const reflection = /* glsl */ `
uniform sampler2D ceiling;
uniform float gloss;
vec3 reflectedFittings(vec3 p, vec3 n, float spread) {
  if(gloss==0.)return vec3(0.);
  vec3 dir=reflect(normalize(p-cameraPosition),n);
  float story=step(5.32,p.y);
  float h=4.12+story*5.4-p.y;
  float distanceToPlane=h/max(.015,dir.y);
  vec2 at=p.xz+dir.xz*distanceToPlane;
  float k=smoothstep(.07,.23,dir.y) * (1.-smoothstep(9.,18.,distanceToPlane)) *
    smoothstep(0.,.45,h)*(1.-smoothstep(56.4,57.,abs(at.x)))*
    (1.-smoothstep(36.9,37.5,abs(at.y)));
  vec2 uv=vec2(at.x/120.+.5,(at.y/80.+.5+story)*.5);
  float level=clamp(log2(max(.47,distanceToPlane*spread)),0.,4.);
  return textureLod(ceiling,uv,level).rgb * k * gloss;
}
`

export const polished = /* glsl */ `
vec3 polishN=inverseTransformDirection(normal, viewMatrix);
float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
float smoothFace=1.-smoothstep(.36,.89,roughnessFactor);
vec3 glint = reflectedFittings(campusPosition,polishN,.24+roughnessFactor*1.22);
outgoingLight += glint*(.19+.65*sheen)*(.43+.57*smoothFace)*mix(1.,.37,field.a);
`

export function glazing(
  mat: T.MeshStandardMaterial,
  ceiling: T.Texture,
  gloss: { value: number },
  strength: number,
) {
  mat.customProgramCacheKey = () => 'glass-' + strength
  mat.onBeforeCompile = (s) => {
    s.uniforms.ceiling = { value: ceiling }
    s.uniforms.gloss = gloss
    s.fragmentShader =
      reflection +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float falloff = pow(1. - abs(dot(normal,normalize(vViewPosition))),3.);
      vec3 wallNormal=inverseTransformDirection(normal, viewMatrix);
      vec3 pane=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix)*length(vViewPosition);
      vec3 image=reflectedFittings(pane,wallNormal,.126);
      float hot=max(max(image.r,image.g),image.b);
      outgoingLight+=image*(.87+.55*falloff);
      diffuseColor.a+= ${strength.toFixed(2)}*falloff+.27*hot;
      #include <opaque_fragment>`,
      )
  }
  return mat
}
