import type { Seat } from './seated.ts'

// World-space tops of the cushions and slats. The camera yaw on the
// outdoor benches follows the pavement to frame the entrance and mountains.
export const seats: Seat[] = [
  { name: 'Cinema row F', x: 19.058, y: 0.5045, z: 18.7015, yaw: -Math.PI / 2 },
  { name: 'Café banquette', x: 28.663, y: 0.546, z: 0.706, yaw: 1.43 },
  { name: 'Games Room sofa', x: 35.698, y: 0.5955, z: -6.924, yaw: -1.97 },
  { name: 'Amphitheatre front row', x: 44.188, y: 0.4965, z: -29.8, yaw: -0.145 },
  { name: 'Red Lounge steps', x: -45.974, y: 0.522, z: 0.28, yaw: -0.139 },

  { name: 'Library alcove', x: -21.376, y: 5.872, z: -34.34, yaw: Math.PI },
  { name: 'Commons pouf', x: 24.551, y: 5.853, z: -25.287, yaw: 0.39 },
  { name: 'Design Studio sofa', x: 38.469, y: 5.8885, z: 3.772, yaw: -0.32 },
  { name: 'Canopy window table', x: -22.459, y: 5.876, z: 30.171, yaw: -2.97 },
  { name: 'Stair Hall ottoman', x: -4.848, y: 5.784, z: 2.55, yaw: -1.447 },

  { name: 'Entrance bench', x: 10.984, y: 0.4535, z: 41.632, yaw: 1.29 },
  { name: 'Mountain view bench', x: -60.926, y: 0.4535, z: 26.968, yaw: -2.725 },
]
