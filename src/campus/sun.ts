import { type Drawing, rise } from './kit.ts'
import { halfDepth, halfWidth } from './layout.ts'

// Parallel rays start on the south glazing. The two times of day use
// different elevations, one projected depth field per floor and time.
const perMetre = 32
export const columns = 2 * halfWidth * perMetre
const rows = 4 * perMetre
export const sunRows = 4 * rows
const depthScale = 20
const east = 0.47
const slopes = [0.65, 0.338]
export function depthAt(data: Uint8Array, x: number, altitude: number, floor: number, lowSun: number) {
  return (
    data[
      (Math.floor(altitude * perMetre) + (floor + lowSun * 2) * rows) * columns +
        Math.floor((x + halfWidth) * perMetre)
    ] / depthScale
  )
}

export function sunDepth(drawings: Drawing[]) {
  const map = new Uint8Array(columns * sunRows).fill(255)
  for (const d of drawings)
    for (const part of d.parts) {
      if (part.shape !== 'box' && part.shape !== 'soft') continue
      if (part.mat === 'glass' || (typeof part.mat === 'object' && part.mat.base === 'glass')) continue
      const { x, y, z, w, h, d: depth, yaw, rx, rz } = part
      if (Math.abs(rx) + Math.abs(rz) > 0.14 || Math.max(w, depth, h) < 0.12) continue
      const dist = halfDepth - z
      const floor = Number(y >= rise - 0.04)
      const base = y - rise * floor - h * 0.5
      if (base + h < 0.025 || base > 3.8) continue
      const c = Math.cos(yaw)
      const s = Math.sin(yaw)
      const extent = (Math.abs(w * s) + Math.abs(depth * c)) * 0.5
      const near = Math.max(0, dist - extent)
      const far = dist + extent
      if (far <= 0 || near > 11.4) continue
      const width = (Math.abs(w * c) + Math.abs(depth * s)) * 0.5
      const left = Math.max(0, Math.floor((halfWidth + x - width - east * far) * perMetre))
      const right = Math.min(columns, Math.ceil((halfWidth + x + width - east * near) * perMetre))
      // Transform the ray into the block's local horizontal axes. Its two
      // slab intervals depend only on the column, once for both sun angles.
      const u = east * c + s,
        v = east * s - c
      const invX = 1 / (Math.abs(u) < 1e-8 ? 1e-8 : u)
      const invZ = 1 / (Math.abs(v) < 1e-8 ? 1e-8 : v)
      const dx = Math.abs(w * 0.5 * invX),
        dz = Math.abs(depth * 0.5 * invZ)
      for (let i = left; i < right; i++) {
        const offset = (i + 0.5) / perMetre - halfWidth - x
        const ax = (s * dist - c * offset) * invX
        const az = (-c * dist - s * offset) * invZ
        const enter = Math.max(near, ax - dx, az - dz)
        const leave = Math.min(far, ax + dx, az + dz)
        if (leave <= enter) continue
        for (let angle = 0; angle < 2; angle++) {
          const slope = slopes[angle]
          const first = Math.max(0, Math.ceil((base + slope * enter) * perMetre - 0.5))
          const last = Math.min(rows - 1, Math.floor((base + h + slope * leave) * perMetre - 0.5))
          let k = ((floor + angle * 2) * rows + first) * columns + i
          for (let j = first; j <= last; j++, k += columns) {
            const t = Math.max(enter, ((j + 0.5) / perMetre - (base + h)) / slope)
            const zValue = Math.round(depthScale * t)
            if (map[k] > zValue) map[k] = zValue
          }
        }
      }
    }
  return map
}

// Compare before filtering. Interpolating distances produces bright lines
// behind columns when a deep room and a curtain occupy adjacent texels.
export const sunShader = /* glsl */ `
uniform sampler2D southDepth;
uniform float lowSun;
float sunPath(vec3 p, float slopeIndex) {
 float dist=37.5-p.z;
 if(dist<.12 || dist>11.4 || abs(p.x)>57.) return 0.;
 float floorID=step(5.32,p.y);
 float height=(p.y-5.4*floorID)+dist*mix(.65,.338,slopeIndex);
 float paneX=p.x-.47*dist;
 if(height<.01 || height>3.79 || abs(paneX)>56.98) return 0.;
 vec2 grid=vec2(${columns}.0,${sunRows}.0);
 vec2 pixel=vec2(paneX+57.,height+4.*(floorID+slopeIndex*2.))*32.-.5;
 vec2 uv=(floor(pixel)+.5)/grid;
 vec2 dx=vec2(1./grid.x,0.),dy=vec2(0.,1./grid.y);
 vec4 planes=12.75*vec4(texture2D(southDepth,uv).r,texture2D(southDepth,uv+dx).r,texture2D(southDepth,uv+dy).r,texture2D(southDepth,uv+dx+dy).r);
 vec4 lit=smoothstep(vec4(dist-.145),vec4(dist-.038),planes);
 vec2 f=fract(pixel);
 return mix(mix(lit.x,lit.y,f.x),mix(lit.z,lit.w,f.x),f.y);
}
float transmission(vec3 p, float shaft) {
 if(shaft<.01)return 0.;
 if(lowSun<=.001)return sunPath(p,0.);
 if(lowSun>=.999)return sunPath(p,1.);
 return mix(sunPath(p,0.),sunPath(p,1.),lowSun);
}`
