import { blueprint, type Zone } from './kit.ts'
import { sorters, type Sorter } from '../game/transfer.ts'
import { plot } from './layout.ts'

const navy = 0x17313e,
  ivory = 0xf4f3ea
const pi = Math.PI
function cabinet(s: Zone, { key, ink }: Sorter) {
  s.shade(0, 0.043, 2.94, 1.37, 0.022, 0.66)
  s.block(0, -0.032, 1.563, 0.517, 2.542)
  s.box('ink', 0, 0.058, 0, 1.348, 0.109, 0.423)
  s.soft(ink, 0, 1.147, -0.036, 1.531, 2.152, 0.417)
  s.box(ink, 0, 0.48, 0.031, 1.528, 0.769, 0.413)
  s.box('metal', 0, 0.838, 0.081, 1.505, 0.065, 0.451)
  s.box('metal', 0, 1.416, 0.162, 1.451, 1.148, 0.086)
  s.box(ivory, -0.193, 1.414, 0.208, 0.987, 0.994, 0.023)
  s.box('ice', -0.193, 1.414, 0.227, 0.916, 0.916, 0.013)
  s.box('ink', 0.491, 1.339, 0.207, 0.344, 0.911, 0.022)
  s.text('ROUTE', 0.488, 1.676, 0.222, 0.267, 0.071, ivory)
  s.text(key, 0.486, 1.45, 0.222, 0.183, 0.283, 0xffc64a)
  s.box('metal', 0.477, 1.189, 0.228, 0.266, 0.031, 0.051)
  s.box('bulb', 0.477, 1.19, 0.256, 0.188, 0.009, 0.006)
  s.box(0xc9b46a, 0.477, 1.077, 0.225, 0.239, 0.112, 0.055)
  s.text('READ', 0.477, 1.08, 0.257, 0.186, 0.064, navy)
  s.box(navy, 0, 2.219, 0, 1.579, 0.426, 0.461)
  s.text('DISPATCH     /     ' + key, 0, 2.207, 0.237, 1.39, 0.217, ivory)
  s.box('light', 0, 2.444, 0, 1.548, 0.026, 0.309)
  s.box('ink', 0, 0.549, 0.248, 0.784, 0.188, 0.035)
  s.box('metal', 0, 0.51, 0.289, 0.814, 0.056, 0.138)
  s.text('TRANSFER    SLIPS', 0, 0.53, 0.361, 0.691, 0.055, ivory)
  for (let j = 0; j < 4; j++) s.box('metal', 0.528, 0.332 + j * 0.052, 0.239, 0.245, 0.021, 0.014)
  for (const side of [-1, 1]) {
    const flank = s.local(side * 0.786, 2.213, 0, (side * pi) / 2)
    flank.box(ink, 0, 0, 0, 0.439, 0.42, 0.021)
    flank.text(key, 0, 0, 0.018, 0.344, 0.332, ivory)
    s.box('metal', 0.619 * side, 2.568, 0.012, 0.058, 0.299, 0.063)
  }
  // The cross-corridor blade can be seen on approach from either side.
  const flag = s.local(0, 2.798, 0.294, pi / 2)
  flag.box(ink, 0, 0, 0, 1.141, 0.41, 0.076)
  for (const side of [-1, 1])
    flag.text('DESK ' + key, 0, 0, side * 0.044, 0.986, 0.232, ivory, null, side > 0 ? 0 : pi)
  s.glow(0, 2.468, 0.114, 0.94, 0xfff9cc, 0.18)
  s.device('sorter', 0, 1.414, 0.238, 1.457, 1.203, 0.15)
}
export function dispatchDesks() {
  return sorters.map((sorter) => {
    const { x, z, yaw, level, key } = sorter
    const area = plot('desk-' + key, 'Dispatch ' + key, level, x - 0.811, x + 0.811, z - 0.35, z + 0.35)
    return blueprint(area, (zone) => cabinet(zone.local(0, 0, 0, yaw), sorter))
  })
}
