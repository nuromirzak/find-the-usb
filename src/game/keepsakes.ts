import * as T from 'three'
import { box, part, print, disk, steel, hoop, silver } from '../objects'
import { painted } from '../materials'

const paper = 0xfff9e8
const ink = 0x211e20
const teal = 0x1d766a
const brass = new T.MeshStandardMaterial({ color: 0xd6a955, roughness: 0.42, metalness: 0.58 })
const pi = Math.PI

// Two leaves open from the long edges of the mailer, slightly out of sync.
export function shippingBox(body: T.Group, away: T.Group, near: T.Group, contents: T.Group) {
  box(body, 0xd1a36b, 0, 0.036, 0, 0.389, 0.044, 0.271)
  contents.position.y = 0.042
  const kraft = 0xb7814f,
    edge = 0xe3bd87
  box(body, kraft, 0, 0.008, 0, 0.412, 0.016, 0.29)
  for (const side of [-1, 1]) {
    box(body, kraft, 0, 0.085, 0.14 * side, 0.412, 0.169, 0.01)
    box(body, edge, 0.2 * side, 0.085, 0, 0.012, 0.169, 0.27)
    const leaf = side === -1 ? away : near
    box(leaf, 0xd1a36b, 0, 0, -side * 0.072, 0.411, 0.009, 0.142)
    box(leaf, edge, 0, 0.0047, -side * 0.14, 0.41, 0.001, 0.005)
    for (const x of [-0.165, 0.163]) {
      box(leaf, 0xc89157, x, 0.005, -side * 0.071, 0.034, 0.0015, 0.141)
      box(body, 0xad7348, x, 0.129, side * 0.145, 0.034, 0.082, 0.002)
    }
  }
  for (let i = 0; i < 25; i++)
    box(body, ink, 0.084 + i * 0.0025, 0.046, 0.1461, i % 2 ? 0.001 : 0.002, 0.034, 0.001)
  for (const x of [-0.128, -0.103]) {
    box(body, ink, x, 0.054, 0.146, 0.006, 0.033, 0.001)
    for (const s of [-1, 1])
      box(body, ink, x + 0.005 * s, 0.069, 0.1461, 0.006, 0.018, 0.001).rotation.z = 0.62 * s
  }
  for (let i = -1; i <= 1; i++) {
    const p = part(contents, i * 0.098, 0.065, 0.013, i * 0.08)
    disk(p, paper, 0, 0, 0, 0.046, 0.095)
    for (const radius of [0.043, 0.034, 0.019]) hoop(p, 0xdbcdb5, 0, 0.0476, 0, radius, 0.0008)
    disk(p, kraft, 0, 0.048, 0, 0.014, 0.001)
    disk(p, ink, 0, 0.049, 0, 0.0105, 0.001)
  }
}

export function biscuitTin(body: T.Group, lid: T.Group, contents: T.Group) {
  box(body, steel, 0, 0.012, 0, 0.38, 0.022, 0.255, 0.01)
  box(body, 0x294a4a, 0, 0.022, 0, 0.361, 0.003, 0.234)
  for (const s of [-1, 1]) {
    box(body, teal, 0, 0.07, s * 0.122, 0.376, 0.112, 0.011, 0.005)
    box(body, teal, s * 0.183, 0.07, 0, 0.012, 0.113, 0.244, 0.005)
    for (const height of [0.025, 0.104, 0.124]) {
      box(body, brass, 0, height, s * 0.127, 0.372, 0.004, 0.003)
      box(body, brass, s * 0.188, height, 0, 0.003, 0.004, 0.243)
    }
    box(body, steel, s * 0.106, 0.121, -0.128, 0.042, 0.02, 0.013, 0.005)
  }
  box(lid, brass, 0, 0.007, 0.131, 0.386, 0.015, 0.262, 0.007)
  box(lid, teal, 0, 0.016, 0.131, 0.377, 0.007, 0.252, 0.003)
  box(lid, teal, 0, -0.001, 0.131, 0.328, 0.004, 0.198, 0.002)
  for (const s of [-1, 1])
    for (let i = -3; i <= 3; i++) {
      const x = s * (0.137 - 0.002 * i * i),
        z = 0.13 + i * 0.029
      disk(lid, brass, x, 0.02, z, 0.0055, 0.002)
      box(lid, brass, x + s * 0.009, 0.021, z + 0.007, 0.005, 0.002, 0.012).rotation.y = s * 0.73
    }
  box(lid, steel, 0, -0.003, 0.261, 0.044, 0.033, 0.009, 0.004)
  for (const s of [-1, 1]) {
    const x = s * 0.069
    disk(contents, 0xb87535, x, 0.034, 0, 0.056, 0.022)
    disk(contents, 0xd89647, x, 0.046, 0, 0.051, 0.004)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = 0.012 + 0.004 * i
      disk(contents, 0x4a2c1a, x + Math.cos(a) * r, 0.049, Math.sin(a) * r, 0.0045, 0.003)
    }
  }
}

function instantPrint(parent: T.Group, x: number, y: number, z: number, yaw: number, late: boolean) {
  const photo = part(parent, x, y, z, yaw)
  box(photo, paper, 0, 0, 0, 0.125, 0.002, 0.142)
  const sky = painted(192, 192, (c) => {
    const wash = c.createLinearGradient(0, 0, 0, 192)
    wash.addColorStop(0, late ? '#875265' : '#447683')
    wash.addColorStop(1, late ? '#ffc577' : '#d9d8c2')
    c.fillStyle = wash
    c.fillRect(0, 0, 192, 192)
    c.fillStyle = '#ffe8ac'
    c.beginPath()
    c.arc(late ? 49 : 140, 56, 21, 0, pi * 2)
    c.fill()
    const peak = (x: number, y: number, r: number, color: string) => {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x - r, y + r)
      c.lineTo(x, y)
      c.lineTo(x + r, y + r)
      c.fill()
    }
    for (const [x, y] of [
      [39, 78],
      [171, 63],
      [103, 40],
    ]) {
      peak(x, y, 161, late ? '#5a3948' : '#366373')
      peak(x, y, 22, '#fbf4dd')
    }
    for (let i = 0; i < 23; i++) {
      const x = i * 10
      peak(x, 110 + Math.sin(x * 0.37) * 21, 100, late ? '#3e2634' : '#1c3a36')
    }
  })
  print(photo, sky, 0, 0.0015, -0.007, 0.112, 0.111, true)
  box(photo, ink, -0.028, 0.0015, 0.06, 0.048, 0.0009, 0.002)
}
export function album(body: T.Group, cover: T.Group, contents: T.Group) {
  box(body, 0x602338, 0, 0.007, 0, 0.39, 0.014, 0.281, 0.006)
  box(body, 0x8a3040, 0, 0.053, -0.134, 0.389, 0.105, 0.025, 0.012)
  for (const s of [-1, 1]) {
    box(body, paper, 0.18 * s, 0.057, 0, 0.016, 0.09, 0.266)
    box(body, paper, 0, 0.057, 0.122 * s, 0.37, 0.09, 0.019)
    for (let i = 0; i < 9; i++) {
      box(body, 0xc7af8d, 0, 0.015 + i * 0.01, 0.132 * s, 0.374, 0.001, 0.001)
      box(body, 0xc7af8d, 0.188 * s, 0.015 + i * 0.01, 0, 0.001, 0.001, 0.26)
    }
  }
  box(body, 0x402a2d, 0, 0.018, 0, 0.35, 0.012, 0.223)
  box(cover, 0x822f40, 0, 0.007, 0.14, 0.39, 0.014, 0.281, 0.006)
  box(cover, 0x2e282c, 0, -0.001, 0.14, 0.344, 0.003, 0.224, 0.001)
  for (const s of [-1, 1]) {
    box(cover, brass, 0.173 * s, 0.014, 0.14, 0.003, 0.002, 0.24)
    box(cover, brass, 0, 0.014, 0.14 + 0.12 * s, 0.346, 0.002, 0.003)
    for (const dir of [-1, 1])
      box(cover, brass, 0.171 * s, 0.014, 0.14 + 0.118 * dir, 0.02, 0.002, 0.02).rotation.y = pi / 4
  }
  const stamp = painted(640, 108, (c) => {
    c.fillStyle = '#f4d794'
    c.font = 'bold 74px Georgia'
    c.textAlign = 'center'
    c.fillText('A L M A T Y', 320, 80)
  })
  const type = print(cover, stamp, 0, 0.0155, 0.077, 0.207, 0.035, true)
  type.material.transparent = true
  const inside = part(cover, 0, -0.004, 0.14)
  inside.rotation.x = pi
  instantPrint(inside, -0.076, 0, 0, 0.065, false)
  instantPrint(inside, 0.077, 0, 0, -0.064, true)
  instantPrint(contents, -0.055, 0.026, 0, -0.3, true)
  instantPrint(contents, 0.044, 0.029, -0.005, 0.12, false)
}

// A short mechanical eject stroke pulls the cassette tray out of a recessed well.
export function recorder(body: T.Group, tray: T.Group, contents: T.Group) {
  const black = 0x1a2427,
    cream = 0xe1ce9e
  box(body, black, 0, 0.013, 0, 0.43, 0.026, 0.289, 0.01)
  box(body, 0x355159, 0, 0.122, -0.095, 0.426, 0.209, 0.098, 0.014)
  box(body, ink, 0, 0.154, -0.006, 0.269, 0.143, 0.086, 0.008)
  box(body, cream, 0, 0.179, 0.006, 0.27, 0.092, 0.081, 0.006)
  box(body, black, 0, 0.187, 0.048, 0.233, 0.047, 0.005, 0.002)
  for (let i = -22; i <= 22; i++)
    box(body, cream, 0.005 * i, 0.184, 0.051, 0.0015, i % 5 ? 0.009 : 0.023, 0.001)
  box(body, 0xe06942, 0.016, 0.187, 0.052, 0.003, 0.04, 0.002)
  for (const s of [-1, 1]) {
    const x = s * 0.171
    box(body, 0x886042, x, 0.117, 0, 0.088, 0.22, 0.29, 0.008)
    box(body, black, x, 0.11, 0.144, 0.078, 0.182, 0.013, 0.006)
    for (const y of [0.072, 0.148]) {
      disk(body, ink, x, y, 0.15, 0.034, 0.009).rotation.x = pi / 2
      hoop(body, steel, x, y, 0.154, 0.033, 0.002).rotation.x = 0
      disk(body, 0x353e42, x, y, 0.155, 0.017, 0.003).rotation.x = pi / 2
      for (let i = -4; i <= 4; i++) box(body, 0x151718, x, y + i * 0.006, 0.157, 0.061, 0.002, 0.002)
    }
    disk(body, silver, x, 0.229, -0.097, 0.027, 0.015)
    box(body, black, x, 0.237, -0.11, 0.003, 0.002, 0.021)
  }
  for (let i = -3; i <= 3; i++)
    box(body, i === -3 ? 0xb74b33 : cream, i * 0.031, 0.228, 0.014, 0.027, 0.017, 0.042, 0.003)
  box(tray, black, 0, 0.032, 0.022, 0.247, 0.012, 0.236)
  box(tray, 0x3d494d, 0, 0.076, 0.139, 0.248, 0.107, 0.015, 0.006)
  box(tray, silver, 0, 0.081, 0.148, 0.224, 0.077, 0.004)
  box(tray, ink, 0, 0.082, 0.151, 0.209, 0.064, 0.003)
  for (const s of [-1, 1]) disk(tray, cream, s * 0.075, 0.08, 0.154, 0.018, 0.004).rotation.x = pi / 2
  box(contents, ink, 0, 0.049, 0.026, 0.134, 0.019, 0.086, 0.004)
  box(contents, cream, 0, 0.059, 0.023, 0.124, 0.002, 0.051)
  box(contents, 0x9e4032, 0, 0.061, 0.041, 0.114, 0.002, 0.008)
  for (const s of [-1, 1]) {
    disk(contents, ink, s * 0.026, 0.062, 0.019, 0.012, 0.003)
    disk(contents, steel, s * 0.026, 0.064, 0.019, 0.006, 0.001)
  }
}
