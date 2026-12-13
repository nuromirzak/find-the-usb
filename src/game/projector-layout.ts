// The screen and the projector share an axis. The auditorium faces east,
// so its local +Z points west towards the foyer, and local +X points south.
export const hall = { x: 20, z: 18.5, yaw: -Math.PI / 2 }
export const stageAt = { x: 2.117, z: -8.047 }
export const picture = { x: stageAt.x, y: 2.026, z: stageAt.z - 1.133, w: 6.332, h: 3.248 }
export const lens = { x: stageAt.x, y: 3.216, z: 3.862 }
export const stand = { x: 0.277, z: 5.303, top: 1.053 }
export const monitor = { x: stand.x, y: 1.262, z: stand.z - 0.089, tilt: -0.223 }
export const projectorSpot = {
  area: 'blackbox',
  kind: 'projector',
  x: hall.x - stand.z,
  y: 1.251,
  z: hall.z + stand.x,
  yaw: hall.yaw,
  width: 0.612,
  height: 0.405,
  depth: 0.502,
} as const
