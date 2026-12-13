import { halfWidth, halfDepth } from '../campus/layout.ts'

// A continuous path tangent to each wall, rounded at the four corners.
// Distance is measured along the path, including the turns.
export function promenade(radius: number) {
  const a = 2 * halfWidth,
    b = 2 * halfDepth,
    arc = (radius * Math.PI) / 2
  const half = a + b + 2 * arc
  function point(distance: number) {
    let u = ((distance % (2 * half)) + 2 * half) % (2 * half)
    const sign = u >= half ? -1 : 1
    if (sign < 0) u -= half
    const rotate = sign === 1 ? 0 : Math.PI
    if (u < a) return { x: sign * (u - halfWidth), z: sign * (halfDepth + radius), yaw: Math.PI / 2 + rotate }
    u -= a
    if (u < arc) {
      const theta = u / radius
      return {
        x: sign * (halfWidth + radius * Math.sin(theta)),
        z: sign * (halfDepth + radius * Math.cos(theta)),
        yaw: Math.PI / 2 + theta + rotate,
      }
    }
    u -= arc
    if (u < b) return { x: sign * (halfWidth + radius), z: sign * (halfDepth - u), yaw: Math.PI + rotate }
    const theta = (u - b) / radius
    return {
      x: sign * (halfWidth + radius * Math.cos(theta)),
      z: -sign * (halfDepth + radius * Math.sin(theta)),
      yaw: Math.PI + theta + rotate,
    }
  }
  return { length: 2 * half, point }
}
