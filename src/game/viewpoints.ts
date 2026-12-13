import { areas, roomAt } from '../campus/layout.ts'
import { rise } from '../campus/kit.ts'

// Camera XZ and the point in the frame the courier was facing.
// All prints are taken at standing eye height with the same lens.
const poses: Record<string, [number, number, number, number, number]> = {
  reception: [-0.8, 34, 0.65, 2.25, 18],
  blackbox: [20.4, 25.5, 20.06, 2.36, 14.02],
  motor: [47.89, 22.44, 44.65, 1.59, 13.87],
  expo: [15.8, 31.7, 23, 1.43, 31.5],
  american: [-13.96, 29.91, -22.35, 1.42, 17.9],
  canteen: [-43.88, 25.33, -50.4, 1.42, 20.74],
  lounge: [-43.04, 4.63, -45.09, 1.51, -7],
  hub: [-14.132, 5.398, -16.224, 1.53, -4.828],
  grounds: [17.8, 3.3, 18.4, 1.65, -5.23],
  play: [36.15, -0.32, 40.26, 1.08, -4.22],
  arena: [44.6, -31.3, 44.69, 1.79, -20.9],
  freedom: [17.4, -28.1, 23.34, 1.9, -31.98],
  pavilion: [0.57, -16.09, 0, 2.4, -26],
  workshop: [-21.58, -18.1, -15.23, 1.21, -33.9],
  family: [-44.6, -24.7, -48.1, 1.46, -31],
  suites: [-44.862, 10.023, -44.313, 7.035, 18.632],
  tropical: [-20.73, 31.66, -21.32, 7.31, 13.76],
  gym: [15.2, 18.9, 11.86, 6.8, 17.2],
  kitchen: [43.6, 27.1, 41.36, 6.99, 15.04],
  capsule: [-34.273, 1.682, -39.651, 6.731, -3.107],
  vinyl: [-20.237, 5.335, -20.412, 7.161, -5.333],
  press: [15, -2.1, 21.45, 6.64, -9.61],
  gallery: [42.178, 2.46, 39.129, 6.945, -5.821],
  archive: [-41.304, -19.369, -46.864, 7.114, -28.681],
  library: [-19.74, -18.02, -19.61, 7.37, -29.61],
  commons: [28.043, -25.828, 13.679, 6.912, -27.372],
  annex: [46.289, -18.946, 44.21, 7.281, -26.573],
}
export const lens = 59
export const filmRatio = 1.5
export function viewpoint(id: string) {
  const [x, z, tx, ty, tz] = poses[id]
  const level = areas.get(id)!.level
  const y = level * rise
  const yaw = Math.atan2(x - tx, z - tz),
    pitch = Math.atan2(ty - y - 1.62, Math.hypot(x - tx, z - tz))
  return { id, x, y, z, level, yaw, pitch, focus: { x: tx, y: ty, z: tz } }
}
export type Viewpoint = ReturnType<typeof viewpoint>
export type Sight = { x: number; z: number; eye: number; yaw: number; pitch: number }
export function matchView(target: Viewpoint, p: Sight) {
  const dx = target.x - p.x,
    dz = target.z - p.z
  const gap = Math.hypot(dx, dz)
  const level = p.eye > rise ? 1 : 0
  const area = roomAt(p.x, p.z, level)
  const error = target.yaw - p.yaw
  const yaw = Math.atan2(Math.sin(error), Math.cos(error))
  const pitch = target.pitch - p.pitch
  const sameRoom = area?.id === target.id
  const close = gap <= 1.82
  const aligned = Math.abs(yaw) < 0.225 && Math.abs(pitch) < 0.192
  const rightHeight = Math.abs(p.eye - target.y - 1.62) < 0.37
  const matched = sameRoom && close && aligned && rightHeight
  const hints = () => {
    if (matched) return 'Matched · Take photo'
    if (level !== target.level) return 'Look on level 0' + (1 + target.level)
    if (!sameRoom) return 'Find the room in the print'
    if (!rightHeight) return 'Stand at eye level'
    if (Math.abs(yaw) >= 0.225) return yaw > 0 ? 'Turn left' : 'Turn right'
    if (!close) {
      const forward = -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz
      const side = Math.cos(p.yaw) * dx - Math.sin(p.yaw) * dz
      if (Math.abs(forward) > Math.abs(side)) return forward > 0 ? 'Step forward' : 'Step back'
      return side > 0 ? 'Step right' : 'Step left'
    }
    return pitch > 0 ? 'Tilt up' : 'Tilt down'
  }
  return { matched, close, sameRoom, aligned, hint: hints() }
}
