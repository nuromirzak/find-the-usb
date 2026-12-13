import { Figure } from './figure'
import type { Bone } from 'three'
import { skinOf, type Look } from './portrait'

const white = 0xf3eee1,
  sole = 0x1f2329,
  buckle = 0xd6ae60
export type Activity =
  'walk' | 'type' | 'book' | 'coffee' | 'phone' | 'serve' | 'host' | 'parcel' | 'present' | 'listen'
export interface Wardrobe extends Look {
  top: number
  trouser: number
  shoe: number
  trim: number
  cutFit?: number
  long?: boolean
  badge?: boolean
  activity: Activity
}

export function jacket(f: Figure, pelvis: Bone, chest: Bone, outfit: Wardrobe) {
  const { top, trouser, trim, skin, activity, cutFit = 1 } = outfit
  f.oval(pelvis, trouser, 0, 0.013, 0, 0.169 * cutFit, 0.114, 0.12)
  f.form(chest, skinOf(skin), [
    [0.47, 0.075, 0.065],
    [0.569, 0.057, 0.058],
    [0.649, 0.051, 0.052],
  ])
  f.form(
    chest,
    top,
    [
      [0.041, 0.172 * cutFit, 0.113, 0.009],
      [0.061, 0.178 * cutFit, 0.117, 0.009],
      [0.228, 0.145 * cutFit, 0.099, 0.002],
      [0.395, 0.183 * cutFit, 0.128, 0.012],
      [0.484, 0.201 * cutFit, 0.108, 0],
      [0.514, 0.185 * cutFit, 0.099, -0.003],
      [0.554, 0.082, 0.074],
      [0.551, 0.063, 0.066],
    ],
    16,
  )
  f.form(
    chest,
    trim,
    [
      [0.038, 0.175 * cutFit, 0.129, 0.006],
      [0.057, 0.182 * cutFit, 0.131, 0.006],
      [0.069, 0.181 * cutFit, 0.129, 0.006],
    ],
    16,
  )
  f.form(
    chest,
    activity === 'serve' ? 0xc18036 : trim,
    [
      [0.539, 0.121, 0.095, 0],
      [0.558, 0.079, 0.075, 0],
      [0.567, 0.056, 0.059, 0],
    ],
    16,
  )
  if (activity === 'serve') {
    const canvas = 0x664637
    f.form(chest, canvas, [
      [0.017, 0.185, 0.133, 0.009],
      [0.218, 0.166, 0.119, 0.006],
      [0.41, 0.135, 0.112, 0.052],
    ])
    for (const side of [-1, 1]) {
      f.link(chest, canvas, [side * 0.092, 0.406, 0.127], [side * 0.116, 0.513, 0.078], 0.018, 0.016, 6)
      f.link(chest, canvas, [side * 0.116, 0.513, 0.078], [side * 0.118, 0.525, -0.072], 0.016, 0.013, 6)
      f.oval(chest, buckle, side * 0.092, 0.413, 0.132, 0.009, 0.009, 0.006)
    }
    f.slab(chest, 0x815440, 0, 0.142, 0.14, 0.19, 0.127, 0.008, -0.05)
    f.slab(chest, 0xb87345, 0, 0.205, 0.137, 0.193, 0.008, 0.006)
    f.slab(chest, white, -0.039, 0.349, 0.166, 0.107, 0.047, 0.005)
    f.slab(chest, sole, -0.04, 0.349, 0.17, 0.069, 0.008, 0.002)
  } else if (outfit.badge) {
    for (const side of [-1, 1]) {
      f.link(chest, trim, [side * 0.082, 0.542, 0.076], [side * 0.064, 0.482, 0.118], 0.008, 0.009, 6)
      f.link(chest, trim, [side * 0.064, 0.482, 0.118], [side * 0.055, 0.408, 0.144], 0.009, 0.009, 6)
      f.link(chest, trim, [side * 0.055, 0.408, 0.144], [0.007, 0.276, 0.129], 0.009, 0.009, 6)
    }
    f.slab(chest, sole, 0.007, 0.273, 0.129, 0.017, 0.032, 0.014, 0.123)
    f.slab(chest, white, 0.007, 0.215, 0.135, 0.078, 0.096, 0.008, 0.083, 0, -0.053)
    f.slab(chest, trim, 0.009, 0.244, 0.143, 0.077, 0.022, 0.003, 0.081, 0, -0.053)
    f.slab(chest, 0x24323a, 0.005, 0.199, 0.143, 0.058, 0.006, 0.003, 0.081, 0, -0.053)
    f.oval(chest, 0xcc8858, 0.004, 0.221, 0.139, 0.012, 0.012, 0.004)
  } else {
    f.slab(chest, trim, -0.095, 0.396, 0.116, 0.071, 0.01, 0.007, 0.05, -0.46)
    f.oval(chest, trim, -0.104, 0.376, 0.111, 0.012, 0.012, 0.005)
  }
}
export function leg(f: Figure, pelvis: Bone, s: number, o: Wardrobe) {
  const thigh = f.joint(pelvis, s * 0.084 * (o.cutFit ?? 1), 0, 0)
  const shin = f.joint(pelvis),
    foot = f.joint(pelvis)
  const { trouser, shoe, trim } = o
  f.form(
    thigh,
    trouser,
    [
      [-0.432, 0.049, 0.055],
      [-0.411, 0.066, 0.066],
      [-0.347, 0.068, 0.076],
      [-0.117, 0.085, 0.089],
      [-0.034, 0.086, 0.101],
      [0.026, 0.066, 0.074],
    ],
    10,
  )
  f.form(
    shin,
    trouser,
    [
      [-0.38, 0.052, 0.053],
      [-0.364, 0.054, 0.058],
      [-0.19, 0.066, 0.071, -0.009],
      [-0.063, 0.062, 0.065],
      [-0.016, 0.061, 0.06],
      [0.03, 0.052, 0.055],
    ],
    10,
  )
  f.oval(shin, trouser, 0, 0, 0.004, 0.063, 0.068, 0.066, 0, 10)
  f.form(
    shin,
    trim,
    [
      [-0.388, 0.055, 0.056],
      [-0.365, 0.057, 0.058],
    ],
    10,
  )
  f.form(foot, white, [
    [-0.023, 0.045, 0.043],
    [0.085, 0.046, 0.045],
  ])
  f.form(
    foot,
    sole,
    [
      [-0.09, 0.051, 0.124, 0.049],
      [-0.083, 0.06, 0.132, 0.049],
      [-0.078, 0.06, 0.134, 0.049],
    ],
    12,
  )
  f.form(
    foot,
    white,
    [
      [-0.081, 0.06, 0.133, 0.049],
      [-0.056, 0.062, 0.134, 0.049],
    ],
    12,
  )
  f.form(
    foot,
    shoe,
    [
      [-0.057, 0.062, 0.132, 0.049],
      [-0.023, 0.059, 0.126, 0.048],
      [-0.006, 0.057, 0.095, 0.021],
      [0.023, 0.054, 0.064, -0.003],
    ],
    12,
  )
  for (let k = 0; k < 3; k++)
    f.slab(foot, white, 0, 0.014 - k * 0.009, 0.059 + k * 0.018, 0.067, 0.006, 0.009, 0.48)
  f.slab(foot, trim, s * 0.059, -0.035, 0.031, 0.005, 0.019, 0.065, 0.29)
  return { thigh, shin, foot, s }
}
export function arm(f: Figure, chest: Bone, s: number, o: Wardrobe) {
  const { top, trim, cutFit = 1, long, activity } = o
  const skin = skinOf(o.skin)
  const shoulder = f.joint(chest, s * 0.186 * cutFit, 0.463, 0)
  const elbow = f.joint(chest)
  const hand = f.joint(chest)
  f.oval(shoulder, top, 0, 0, 0, 0.071, 0.062, 0.076)
  f.form(
    shoulder,
    top,
    [
      [-0.289, 0.049, 0.054],
      [-0.165, 0.061, 0.066],
      [-0.032, 0.071, 0.076],
      [0.023, 0.061, 0.071],
    ],
    10,
  )
  f.form(
    elbow,
    long ? top : skin,
    [
      [-0.266, 0.037, 0.033],
      [-0.218, 0.037, 0.036],
      [-0.111, 0.047, 0.046],
      [-0.027, 0.053, 0.051],
      [0.021, 0.046, 0.046],
    ],
    10,
  )
  f.oval(elbow, top, 0, 0, 0, 0.057, 0.057, 0.057)
  if (long)
    f.form(
      elbow,
      trim,
      [
        [-0.258, 0.04, 0.037],
        [-0.23, 0.043, 0.041],
      ],
      9,
    )
  else {
    f.form(
      elbow,
      trim,
      [
        [-0.063, 0.055, 0.055],
        [-0.057, 0.058, 0.057],
        [-0.011, 0.059, 0.059],
      ],
      10,
    )
    if (s === 1) {
      f.form(
        elbow,
        sole,
        [
          [-0.244, 0.039, 0.036],
          [-0.216, 0.041, 0.039],
        ],
        9,
      )
      f.slab(elbow, sole, 0.037, -0.23, 0.002, 0.014, 0.047, 0.042)
      f.slab(elbow, 0x638691, 0.044, -0.23, 0.002, 0.004, 0.036, 0.033)
    }
  }
  f.oval(hand, skin, 0, 0, 0, 0.031, 0.024, 0.033)
  f.oval(hand, skin, 0, 0, 0.039, 0.037, 0.026, 0.053)
  for (let i = 0; i < 4; i++) {
    const length = 0.107 + 0.014 * Math.sin((i + 1) * 0.94)
    f.link(hand, skin, [(i - 1.5) * 0.016, 0.001, 0.056], [(i - 1.5) * 0.017, -0.012, length], 0.0105, 0.008)
    f.oval(hand, skin, (i - 1.5) * 0.017, -0.012, length, 0.008, 0.009, 0.009, 0, 6)
  }
  f.oval(hand, skin, -s * 0.032, 0.005, 0.042, 0.016, 0.015, 0.036, -0.22 * s, 7)
  if (activity === 'phone' && s === -1) {
    f.slab(hand, 0x182427, -0.002, 0.024, 0.072, 0.086, 0.012, 0.151)
    f.slab(hand, 0x9fbabc, -0.002, 0.031, 0.071, 0.077, 0.003, 0.142)
    f.slab(hand, 0x224159, -0.002, 0.033, 0.121, 0.071, 0.002, 0.03)
    for (let i = 0; i < 3; i++) f.slab(hand, white, -0.009, 0.033, 0.038 + i * 0.021, 0.051, 0.002, 0.01)
  }
  return { shoulder, elbow, hand, s }
}
