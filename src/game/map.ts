import { stops } from '../campus/shuttle.ts'
import type { Dispatch } from './courier.ts'
import type { WalkLog } from './trail.ts'
import { plots, stairs, areas, dividerX, columnX, columnZ, columnName } from '../campus/layout.ts'
import { type Drawing, type Floor, type Area, rise } from '../campus/kit.ts'

type Marker = { x: number; z: number }
type MapPin = Marker & { level: Floor; name: string; id: string; accent?: number }
const boards: MapPin[] = stops.map(({ key, x, z }) => ({
  id: 'stop-' + key,
  name: key + ' shuttle',
  level: 0,
  x,
  z,
  accent: 0x167486,
}))
export const pinTargets = new Map([...plots, ...boards].map((p) => [p.id, p]))
export function boardPins(dispatch?: Dispatch | null) {
  if (!dispatch) return []
  return [dispatch.from, dispatch.to].map((key) => pinTargets.get('stop-' + key)!)
}
type MapOptions = {
  person?: Marker & { level: Floor; yaw: number }
  pin?: string
  objective?: Marker & { level: Floor }
  names?: boolean
  solid?: boolean
  dispatch?: Dispatch
  trail?: WalkLog
  discoveries?: (Marker & { level: Floor; checked: boolean })[]
}
export function mapSize(level: Floor) {
  return level === 0 ? { width: 1388, height: 998 } : { width: 1164, height: 770 }
}
const scale = 10
const px = (x: number) => +(570 + x * scale).toFixed(1)
const py = (z: number) => +(375 + z * scale).toFixed(1)
const degrees = (angle: number) => +((-angle * 180) / Math.PI).toFixed(2)
const tint = (color: number) => '#' + color.toString(16).padStart(6, '0')
function caption(area: Area, active: boolean) {
  const x = px(area.x),
    y = py(area.z)
  const size = Math.min(18.8, (area.w * 16.4) / area.name.length)
  const width = Math.min(area.w * 10 - 3, area.name.length * size * 0.55 + 22)
  return `<g data-place="${area.id}" transform="translate(${x} ${y})">
    <rect x="${-width / 2}" y="-15" width="${width}" height="30" fill="${active ? '#ffcd3c' : '#f8f6ed'}" stroke="${active ? '#203844' : '#e1ded0'}" stroke-width="1" rx="5"/>
    <text y="${size * 0.338}" fill="#172e38" font-size="${size}" text-anchor="middle" font-weight="700">${area.name}</text>
  </g>`
}
export function mapSvg(level: Floor, drawings: Drawing[], options: MapOptions = {}) {
  const { person, pin, objective, names = true, solid = true } = options
  const rooms = plots.filter((a) => a.level === level)
  const blocks = drawings
    .filter((d) => d.area.level === level && !d.area.id.startsWith('structure') && d.area.id !== 'stairs')
    .flatMap((d) => d.blocks)
  const paths = { furniture: '' as string, partitions: '' as string }
  for (const { x, y, z, yaw, w, h, d } of blocks) {
    if (h < 0.21 || y > rise * level + 1.2 || Math.max(d, w) < 0.37) continue
    const dx = 5 * Math.max(w, 0.185),
      dz = 5 * Math.max(d, 0.185)
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const wall = (w < 0.39 || d < 0.39) && h > 1.6
    const points = [
      [-dx, -dz],
      [dx, -dz],
      [dx, dz],
      [-dx, dz],
    ]
      .map(([xx, zz]) => Math.round(px(x) + xx * c + zz * s) + ' ' + Math.round(py(z) + zz * c - xx * s))
      .join('L')
    paths[wall ? 'partitions' : 'furniture'] += 'M' + points + 'Z'
  }
  const { width, height } = mapSize(level)
  const left = 570 - width / 2,
    top = 375 - height / 2
  const pavement =
    level === 0
      ? `
    <rect x="-95" y="-95" width="1330" height="940" rx="6" fill="#e4e9e3" stroke="#849a92" stroke-width="2"/>
    <rect x="-20" y="-20" width="1180" height="790" rx="20" fill="none" stroke="#618379" stroke-dasharray="8 7" stroke-width="2"/>
    `
      : ''
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${width} ${height}" font-family="DM,Arial,sans-serif" aria-label="Campus map, level ${level + 1}" class="map-plan">
    <rect x="${left}" y="${top}" width="${width}" height="${height}" rx="9" fill="${solid ? '#f8f6ec' : 'none'}"/>
    ${pavement}
    <rect width="1140" height="750" rx="6" fill="#fcfbf6" stroke="#203542" stroke-width="4"/>`
  for (const area of rooms)
    svg += `<rect data-place="${area.id}" x="${px(area.x - area.w / 2)}" y="${py(area.z - area.d / 2)}" width="${area.w * 10}" height="${area.d * 10}" rx="4" fill="${tint(area.accent ?? 0x79928b)}" opacity="${area.id === pin ? '.56' : '.235'}"/>`
  svg += `<path d="${paths.furniture}" fill="#566671" opacity=".19"/><path d="${paths.partitions}" fill="#455560" opacity=".78"/>`
  for (const stair of stairs) {
    const x = px(stair.x),
      y = py(stair.top),
      width = stair.w * 10,
      height = (stair.foot - stair.top) * 10
    const big = stair.x === 0
    svg += `<g transform="translate(${x},${y})" fill="#183341">
      <rect x="${-width / 2}" width="${width}" height="${height}" rx="2"/>
      <path d="${Array.from({ length: 14 }, (_, n) => 'M' + (-width / 2 + 1) + ' ' + ((height * (n + 1)) / 15).toFixed(1) + 'h' + (width - 2)).join('')}" stroke="#7596a0" stroke-width="1.8"/>`
    if (big)
      for (const x of dividerX.slice(1, 4))
        svg += `<path d="M${x * 10} 0v${height}" stroke="#becfd5" stroke-width="1.75"/>`
    svg += `<g transform="translate(0 ${height * 0.5}) rotate(${level * 180})">
      <circle r="${big ? 19 : 13}" fill="#193644"/>
      <path d="M0 8V-7m-6 6 6-6 6 6" fill="none" stroke="#ffe392" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round"/>
    </g></g>`
  }
  if (names) {
    svg += '<g class="column-codes" font-size="11" font-weight="700" text-anchor="middle" fill="#244250">'
    for (const [i, x] of columnX.entries())
      for (const [j, z] of columnZ.entries()) {
        if (level === 0 && i === 3 && j === 3) continue
        svg += `<g transform="translate(${px(x)} ${py(z)})"><rect x="-10" y="-8" width="20" height="16" rx="3" fill="#d3dedc"/><text y="3.9">${columnName(i, j)}</text></g>`
      }
    svg += '</g>'
    for (const area of rooms) svg += caption(area, area.id === pin)
  }
  if (level === 0)
    svg += `<path d="M551 750H589" stroke="#f6be30" stroke-width="7"/>
      <path d="M562 755L570 765L578 755M570 766V781" fill="none" stroke="#254f4f" stroke-width="3"/>
      ${names ? '<rect x="483" y="786" width="174" height="27" rx="7" fill="#265354"/><text x="570" y="805" text-anchor="middle" font-weight="700" font-size="16" fill="#fbf7db">CITY WALK · ENTRY</text>' : ''}`
  if (level === 0 && options.dispatch) {
    const { from, to, seen } = options.dispatch
    for (const [i, key] of [from, to].entries()) {
      const stop = stops.find((s) => s.key === key)!
      const side = key === 'West' ? -1 : key === 'East' ? 1 : key === 'South' ? -1.25 : 0
      const x = px(stop.x),
        y = py(stop.z)
      const color = seen[i] ? '#186a55' : '#123e5a'
      const delta = key === 'North' ? -47 : key === 'South' ? 45 : 0
      const id = 'stop-' + key
      svg += `<g data-place="${id}" transform="translate(${x} ${y})">
        <path d="M0 0L${side * 50} ${delta}" stroke="${color}" stroke-width="3"/>
        <circle r="10" fill="${color}" stroke="white" stroke-width="2"/>
        <g transform="translate(${side * 53} ${delta})">
        <rect x="-43" y="-24" width="86" height="48" rx="6" fill="${color}" stroke="${pin === id ? '#ffbd21' : 'white'}" stroke-width="${pin === id ? 6 : 1}"/>
        <text text-anchor="middle" font-size="16" fill="white" font-weight="800" y="-3">${seen[i] ? '✓ ' : ''}${key}</text>
        <text text-anchor="middle" font-size="12" fill="#ffe6a3" font-weight="700" y="14">SHUTTLE</text></g></g>`
    }
  }
  if (pin) {
    const a = areas.get(pin)
    if (a?.level === level)
      svg += `<rect x="${px(a.x - a.w / 2)}" y="${py(a.z - a.d / 2)}" width="${a.w * 10}" height="${a.d * 10}" rx="5" fill="none" stroke="#c28418" stroke-width="4"/>`
  }
  const walk = options.trail?.path(level)
  if (walk) {
    svg += `<g fill="none" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"><path d="${walk}" stroke="#fefbf1" stroke-width="6.5"/><path d="${walk}" stroke="#1673a4" stroke-width="3.4" stroke-dasharray="8 5"/></g>`
  }
  for (const place of options.discoveries ?? []) {
    if (place.level !== level) continue
    const { x, z, checked } = place
    svg += `<g transform="translate(${px(x)} ${py(z)})" data-search="${checked ? 'checked' : 'scanned'}" pointer-events="none">
      <circle r="9.2" fill="${checked ? '#106955' : '#653997'}" stroke="#fff" stroke-width="1.7"/>
      ${checked ? '<path d="M-4 0L-1 3L4 -3" stroke="white" stroke-width="2.4" fill="none"/>' : '<circle r="3.2" fill="white"/>'}
    </g>`
  }
  if (objective?.level === level)
    svg += `<g transform="translate(${px(objective.x)} ${py(objective.z)})"><circle r="17" fill="#f8cd3c" stroke="#4f371d" stroke-width="2.8"/><path d="M0 -10L3 -3L11 -3L5 2L6.5 10L0 6L-6.5 10L-5 2L-11 -3L-3 -3Z" fill="#263341"/></g>`
  if (person?.level === level)
    svg += `<g transform="translate(${px(person.x)} ${py(person.z)}) rotate(${degrees(person.yaw)})">
    <path d="M0 0L-31 -46Q0 -68 31 -46Z" fill="#008cd5" opacity=".27"/>
    <circle r="16" fill="white" stroke="#044a6d" stroke-width="1.65"/>
    <path d="M0 -12L10 10L0 6L-10 10Z" fill="#0579be" stroke="#044a6d" stroke-width="1.4" stroke-linejoin="round"/></g>`
  return svg + '</svg>'
}
