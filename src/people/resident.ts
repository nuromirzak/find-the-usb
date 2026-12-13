import * as T from 'three'
import { Figure } from './figure'
import { solve, footfall } from './movement'
import { arm, jacket, leg } from './wardrobe'
import type { Coworker } from './positions'
import { portrait } from './portrait'

const pi = Math.PI
const elbowGuide = new T.Vector3()
const kneeGuide = new T.Vector3()
const deskFrame = new T.Quaternion()
const between = (angle: number, span: number) => T.MathUtils.clamp(angle, -span, span)

export function resident(o: Coworker['outfit']) {
  const f = new Figure()
  const hips = f.joint()
  const body = f.joint(hips)
  const head = f.joint(body, 0, 0.602, 0.004)
  const eyelids = portrait(f, head, o)
  jacket(f, hips, body, o)
  const legs = [-1, 1].map((s) => leg(f, hips, s, o))
  const arms = [-1, 1].map((s) => arm(f, body, s, o))
  const { activity } = o
  const read = activity === 'book'
  const keyboard = activity === 'type'
  const listening = activity === 'listen'
  const seated = read || keyboard || listening
  // A deep sofa and a low reading chair need different knee clearances.
  const seatInset = o.seatInset ?? (keyboard ? 0.049 : 0)
  const tray = f.joint(body)
  if (read) {
    for (const s of [-1, 1]) {
      const book = f.joint(tray)
      book.rotation.y = -s * 0.39
      f.slab(book, o.trim, s * 0.084, 0, 0, 0.169, 0.227, 0.018)
      f.slab(book, 0xf6eed7, s * 0.082, 0, -0.016, 0.156, 0.216, 0.023)
      for (let i = 0; i < 9; i++)
        f.slab(book, 0x8f8876, s * 0.081, 0.082 - 0.018 * i, -0.028, i === 7 ? 0.081 : 0.113, 0.004, 0.003)
      f.slab(book, 0xd1953f, s * 0.08, 0.045, 0.01, 0.124, 0.017, 0.003)
      f.slab(book, 0xfcf0c5, s * 0.08, 0.079, 0.01, 0.097, 0.037, 0.003)
    }
    f.slab(tray, 0x652b32, 0, 0.024, -0.02, 0.016, 0.219, 0.006)
  }
  if (activity === 'parcel') {
    f.slab(tray, 0xaf7c4e, 0, 0, 0, 0.406, 0.29, 0.297)
    f.slab(tray, 0xbf945d, 0, 0, 0, 0.064, 0.293, 0.301)
    f.slab(tray, 0xefe4d2, 0.084, 0.028, 0.15, 0.137, 0.079, 0.002)
    for (let k = 0; k < 21; k++)
      f.slab(tray, 0x261f19, 0.035 + k * 0.004, 0.044, 0.152, k % 2 ? 0.003 : 0.002, 0.032, 0.001)
    f.slab(tray, 0x332625, 0.068, 0.013, 0.152, 0.082, 0.005, 0.001)
  }
  if (activity === 'coffee' || activity === 'serve') {
    f.form(
      tray,
      0xf0e4d3,
      [
        [-0.065, 0.037, 0.037],
        [0.048, 0.049, 0.049],
      ],
      16,
    )
    f.form(
      tray,
      0x243e36,
      [
        [-0.041, 0.041, 0.041],
        [0.023, 0.048, 0.048],
      ],
      16,
    )
    f.form(
      tray,
      0x171f23,
      [
        [0.048, 0.053, 0.053],
        [0.061, 0.053, 0.053],
        [0.066, 0.049, 0.049],
        [0.074, 0.048, 0.048],
      ],
      16,
    )
    f.oval(tray, 0xe6ae57, 0, -0.005, 0.045, 0.014, 0.013, 0.002)
  }
  const mesh = f.bind(hips)
  const group = new T.Group()
  group.add(mesh)
  function animate(
    time: number,
    distance: number,
    gaze: number,
    focus: number,
    tilt: number,
    sit = 0.478,
    walking = 0,
    rain = false,
  ) {
    const breath = Math.sin(time * 1.82),
      idle = Math.sin(time * 0.794)
    const stride = (distance * pi) / 0.632,
      cadence = Math.sin(stride)
    const shift = 0.014 * Math.sin(time * 0.485) * (1 - walking) + 0.026 * cadence * walking
    const h = seated ? sit + 0.082 : 0.908 - 0.028 * walking + 0.023 * walking * Math.cos(2 * stride)
    hips.position.set(shift, h, 0.007 * Math.cos(time * 1.02) - seatInset)
    const lean = keyboard ? 0.181 : read ? 0.077 : walking * 0.035
    body.rotation.x = lean + 0.013 + 0.008 * breath
    body.rotation.y = 0.028 * idle - 0.094 * walking * Math.cos(stride) + gaze * focus * 0.12
    body.rotation.z = shift * -0.52
    head.position.y = 0.602 + 0.0027 * breath
    const down = listening
      ? -0.163
      : read
        ? 0.34
        : keyboard
          ? 0.211
          : activity === 'phone'
            ? 0.468
            : activity === 'serve'
              ? 0.201
              : 0.045
    const turn = keyboard ? 0.069 : read ? 0.059 : 0.196
    head.rotation.order = 'YXZ'
    head.rotation.y = between(
      (1 - focus) * (idle * turn + (activity === 'phone' ? -0.16 : 0)) + gaze * 0.86 * focus,
      0.99,
    )
    head.rotation.x =
      T.MathUtils.lerp(down, 0.053 + tilt, focus) + 0.041 * Math.sin(time * 0.918) - lean * 0.62
    head.rotation.z = 0.025 * idle + focus * 0.038
    const blink = time % 4.08
    eyelids.scale.y = 0.061 + 0.939 * Math.min(1, Math.abs(blink - 3.85) * 14)
    const sip = T.MathUtils.smoothstep(Math.cos(time * 0.824), 0.64, 0.984)
    const greet =
      focus && activity === 'host' ? T.MathUtils.smoothstep(Math.cos(time * 1.044), -0.168, 0.59) * focus : 0
    if (read) {
      tray.rotation.x = 0.781 + 0.01 * idle
      tray.position.set(0, 0.286, 0.379)
    } else if (activity === 'parcel') {
      tray.position.set(0, 0.191, 0.306)
    } else if (activity === 'coffee') {
      tray.position.set(-0.103 + 0.105 * sip, 0.31 + 0.232 * sip, 0.334 - 0.159 * sip)
      tray.rotation.x = -0.78 * sip
      head.rotation.x = T.MathUtils.lerp(head.rotation.x, 0.103, sip)
      head.rotation.y *= 1 - sip
    } else if (activity === 'serve') {
      tray.position.set(-0.021 + 0.087 * idle, 0.238, 0.404 + 0.077 * breath)
    }
    for (const { thigh, shin, foot, s } of legs) {
      const step = footfall(distance, s)
      const grounded = (s > 0 ? 0.068 : -0.044) * (1 - walking)
      const advance = seated ? 0.456 + 0.043 * s - seatInset : grounded + step.z * walking
      foot.position.set(
        s * (seated ? 0.139 : 0.124) - shift,
        0.09 - h + step.lift * walking,
        advance - hips.position.z,
      )
      foot.rotation.set(step.pitch * walking, 0.104 * s, 0)
      solve(thigh, shin, foot, kneeGuide.set(0.152 * s, 0, 1), 0.421, 0.424)
    }
    // The desk is stationary while the torso breathes. Work back from the
    // key surface to put the palms into the shoulder rig's local frame.
    if (keyboard) deskFrame.copy(body.quaternion).invert()
    for (const { shoulder, elbow, hand, s } of arms) {
      const pos = hand.position
      hand.rotation.set(1.29, 0, s * 0.86)
      pos.set(0.222 * s, -0.077, 0.043 + 0.014 * idle * s)
      if (keyboard) {
        const tap = Math.sin(time * 12 + s * 1.83)
        pos
          .set(
            s * (0.101 + 0.011 * idle) - shift,
            0.829 + 0.0035 * tap - h,
            0.433 + 0.009 * Math.sin(s * time * 1.83) - hips.position.z,
          )
          .applyQuaternion(deskFrame)
        hand.rotation.set(0.313, -s * 0.218, 0)
        hand.quaternion.premultiply(deskFrame)
      } else if (listening) {
        pos.set(0.129 * s, 0.122, 0.294 + 0.021 * s)
        hand.rotation.set(0.112, -s * 0.385, 0.232 * s)
      } else if (read) {
        pos.set(s * 0.149, 0.232, 0.329)
        hand.rotation.set(-0.36, -s * 0.192, s * 1.043)
      } else if (activity === 'parcel') {
        pos.set(s * 0.203, 0.103, 0.248)
        hand.rotation.set(0.314, -s * 0.044, s * 1.789)
      } else if (activity === 'phone' && s === -1) {
        pos.set(-0.078, 0.272 + 0.007 * idle, 0.324)
        hand.rotation.set(-0.582, 0.153, 0.025)
      } else if (activity === 'coffee' && s === -1) {
        pos.copy(tray.position)
        pos.x -= 0.064
        pos.z -= 0.041
        pos.y -= 0.045 * sip
        hand.rotation.set(-0.046 + 0.31 * sip, 0.184, -1.462)
      } else if (activity === 'serve') {
        pos.copy(tray.position)
        pos.x += s * 0.062
        pos.z -= 0.064
        pos.y -= 0.023
        hand.rotation.set(-0.198, -s * 0.135, s * 1.41)
      } else if (activity === 'host' && s === -1) {
        pos.set(-0.194 - 0.2 * greet, 0.006 + 0.564 * greet, 0.157 + 0.113 * greet)
        hand.rotation.set(0.652 - 2.215 * greet, 0.11, 1.81 * greet + 0.57 * Math.sin(time * 9) * greet)
      } else if (activity === 'present' && s === -1) {
        pos.set(-0.384, 0.314 + 0.082 * idle, 0.313)
        hand.rotation.set(-0.102, -0.48, 2.839)
      } else if (rain && s === 1) {
        pos.set(0.186, 0.283, 0.266)
        hand.rotation.set(0.135, -0.27, -1.338)
      } else if (walking) {
        const swing = s * Math.cos(stride) * walking
        pos.set(s * 0.233, -0.048 + 0.09 * Math.abs(swing), 0.095 - swing * 0.262)
        hand.rotation.set(1.301 + 0.653 * swing, 0, s * 0.931)
      }
      elbowGuide.set((keyboard ? 1.74 : 0.47) * s, -1, -0.71)
      solve(shoulder, elbow, hand, elbowGuide, 0.284, 0.257)
    }
  }
  animate(0, 0, 0, 0, 0)
  function grip(point: T.Vector3) {
    const hand = arms[1].hand
    point.set(0, 0, 0.071).applyQuaternion(hand.quaternion).add(hand.position)
    return point.applyQuaternion(body.quaternion).add(hips.position)
  }
  return { group, mesh, animate, grip }
}
