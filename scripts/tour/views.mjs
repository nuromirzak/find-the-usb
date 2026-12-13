import { plots } from '../../src/campus/layout.ts'
import { viewpoint } from '../../src/game/viewpoints.ts'

const other = {
  demo: [2.5, 35, 0.42],
  plaza: [0, -6, Math.PI],
  studio: [0, 21.74, Math.PI],
  landing: [0.1, 5.2, -1.17],
  street: [0.4, 44.1, 0],
}
const street = { id: 'street', level: 0, name: 'City Walk', x: 0, z: 44.1 }
export const views = [...plots, street].map(({ id, level, name, x, z }) => {
  const p = other[id] ?? (({ x, z, yaw }) => [x, z, yaw])(viewpoint(id))
  return { id, name, level, x, z, point: [p[0], level * 5.4 + 1.62, p[1]], yaw: p[2] }
})
