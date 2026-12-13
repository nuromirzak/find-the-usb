import * as T from 'three'
import { rise, type Drawing, type Part } from './kit'

// Horizontal light probes for each story. This is a low-frequency supplement
// to the moving shadow map. It keeps the color of far fixtures stable even
// when their small models are culled and the player crosses a sector boundary.
const density = 7
const width = 120 * density
const rows = 80 * density

export function lightField(drawings: Drawing[]) {
  const coverage = new Float32Array(width * rows * 2)
  const flux = new Float32Array(width * rows * 2 * 3)
  const color = new T.Color()
  function bulb(part: Part) {
    const mat = part.mat
    if (typeof mat === 'number') return
    const type = typeof mat === 'string' ? mat : mat.base
    if (type !== 'light' && type !== 'bulb' && type !== 'ice') return
    const { x, y, z, w, h, d } = part
    const floor = y > 5.32 ? 1 : 0
    const altitude = Math.max(0.55, y - floor * rise)
    const energy = Math.min(1.6, Math.sqrt(Math.max(0.002, w * h, w * d, d * h)) * 0.94)
    color.setHex(
      typeof mat === 'object' ? mat.tint : type === 'light' ? 0xffe5bb : type === 'ice' ? 0xcfe4ff : 0xffb862,
    )
    const u = (60 + x) * density,
      v = (40 + z) * density
    const radius = Math.min(44, Math.ceil(altitude * 1.58 * density))
    const root = Math.floor(u),
      top = Math.floor(v)
    const normal = 1 / (radius * radius)
    for (let j = Math.max(0, top - radius); j <= Math.min(rows - 1, top + radius); j++) {
      const dy = (j - v) * (j - v)
      for (let i = Math.max(0, root - radius); i <= Math.min(width - 1, root + radius); i++) {
        const f = 1 - ((i - u) * (i - u) + dy) * normal
        if (f <= 0) continue
        const power = energy * f * f * f
        const idx = 3 * ((floor * rows + j) * width + i)
        flux[idx] += color.r * power
        flux[idx + 1] += color.g * power
        flux[idx + 2] += color.b * power
      }
    }
  }
  for (const drawing of drawings) {
    for (const p of drawing.parts) bulb(p)
    for (const block of drawing.blocks) {
      const { x, y, z, w, d, h, yaw } = block
      const floor = y > rise - 0.15 ? 1 : 0
      if (y - floor * rise > 0.45 || h < 0.22) continue
      const u = (60 + x) * density,
        v = (40 + z) * density
      const depth = Math.min(1.2, h * 0.45 + 0.12)
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      const dx = Math.ceil(density * ((Math.abs(w * c) + Math.abs(d * s)) * 0.5 + depth))
      const dz = Math.ceil(density * ((Math.abs(d * c) + Math.abs(w * s)) * 0.5 + depth))
      const offset = Math.floor(u),
        top = Math.floor(v)
      for (let j = Math.max(0, top - dz); j <= Math.min(rows - 1, top + dz); j++) {
        const pz = (j - v) / density
        for (let i = Math.max(0, offset - dx); i <= Math.min(width - 1, offset + dx); i++) {
          const px = (i - u) / density
          const ex = Math.max(0, Math.abs(px * c - pz * s) - w * 0.5)
          const ez = Math.max(0, Math.abs(px * s + pz * c) - d * 0.5)
          const penumbra = Math.max(0, 1 - Math.sqrt(ex * ex + ez * ez) / depth)
          const idx = (floor * rows + j) * width + i
          coverage[idx] = Math.max(coverage[idx], penumbra * penumbra * Math.min(1, h * 0.58 + 0.12))
        }
      }
    }
  }
  const bytes = new Uint8Array(coverage.length * 4)
  for (let i = 0; i < coverage.length; i++) {
    for (let c = 0; c < 3; c++)
      bytes[4 * i + c] = Math.min(255, 255 * (1 - Math.exp(-flux[3 * i + c] * 0.54)))
    bytes[4 * i + 3] = Math.floor(255 * coverage[i])
  }
  const tex = new T.DataTexture(bytes, width, rows * 2, T.RGBAFormat)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

// Separating the two samples prevents floor bleed through the ceiling. Shadow
// terms darken near contact with the ground. The upper wall stays illuminated.
export const fieldShader = /* glsl */ `
vec3 pos = campusPosition;
float story = step(5.32,pos.y);
float altitude = clamp(pos.y - 5.4 * story, 0.0, 5.1);
vec4 field = texture2D(probes, vec2(pos.x/120.0+.5,(pos.z/80.0+.5+story)*.5));
float foot = 1.0 - smoothstep(0.0,1.25,altitude);
float edge = max(abs(pos.x)-46.0, abs(pos.z)-26.5);
float sun = smoothstep(-2.0,11.0,edge);
float daytime = dayProfile.x;
float shafts = dayProfile.y;
float night = dayProfile.w;
vec3 windowLight = mix(vec3(.73,.87,1.07),vec3(1.05,.78,.54),smoothstep(.8,1.32,shafts));
vec3 indirect = mix(vec3(.72,.74,.78),vec3(.19,.25,.37),night)
 + field.rgb * (.82+.69*night+.16*dayProfile.z)
 + windowLight * sun * daytime * .59;
float shade = 1.0 - (field.a * .52 + .07) * foot;
// Project the south window mullions into each room. The curtain wall has
// 48 bays, with opaque precast panels occupying two bays out of nine.
float depth = 37.5-pos.z;
float slot = (57.-pos.x + .47*depth)/2.375;
float leftEdge = min(fract(slot),1.-fract(slot))*2.375;
float rayHeight = altitude + depth * mix(.65,.338,lowSun);
float spread = .023+.014*max(0.,depth);
float openBay = max(step(2.,mod(floor(slot),9.)),(1.-story)*(1.-step(1.,abs(slot-24.))));
float up = smoothstep(.38-spread,.48+spread,rayHeight);
float down = 1.-smoothstep(3.51-spread,3.65+spread,rayHeight);
float grille = smoothstep(.035,.101+spread,leftEdge) * smoothstep(.015,.081+spread,abs(rayHeight-2.75));
float beam = step(.15,depth)*openBay*mix(up*down*grille, 1., lowSun*(1.-lowSun)*4.);
if(beam>.001 && shafts>0.) beam*=transmission(pos,shafts);
indirect += vec3(1.16,.847,.527)*beam*shafts;
float exterior = smoothstep(10.91,11.42,edge);
vec3 outdoors=vec3(1.43,1.48,1.54)*mix(vec3(1.),vec3(.72,.89,1.22),dayProfile.z)*daytime;
outgoingLight *= mix(indirect*shade,outdoors,exterior);
`
