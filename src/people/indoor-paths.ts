import { rise } from '../campus/kit.ts'

export interface Route {
  title: string
  lookId: string
  y: number
  pace: number
  start: number
  via: [number, number][]
  // Look towards the nearby counter, work surface or seating at each end.
  look: [[number, number], [number, number]]
}

export const routes: Route[] = [
  {
    lookId: 'espresso',
    title: 'Roast to Central Square',
    y: 0,
    pace: 1.13,
    start: 0.69,
    via: [
      [18.0, -2.75],
      [15.5, -0.75],
      [5.5, -1.0],
      [-2.5, 3.5],
    ],
    look: [
      [18.18, -6.055],
      [-6.2, 2.7],
    ],
  },
  {
    lookId: 'maker',
    title: 'Reception to Impact Hub',
    y: 0,
    pace: 1.26,
    start: 0.31,
    via: [
      [-7.55, 23.28],
      [-7.75, 18.5],
      [-7.33, 7.35],
      [-8.24, 3.01],
      [-8.24, -0.97],
    ],
    look: [
      [-3.2, 22.42],
      [-15.55, -2.59],
    ],
  },
  {
    lookId: 'garden',
    title: 'Project Lab to The Patio',
    y: 0,
    pace: 1.07,
    start: 0.21,
    via: [
      [-19.0, -13.25],
      [-8.0, -12.5],
      [-1.75, -15.0],
      [-1.0, -15.75],
      [0.0, -29.25],
    ],
    look: [
      [-17.73, -17],
      [3.2, -29.77],
    ],
  },
  {
    lookId: 'delivery',
    title: 'Van Yard to Games Room',
    y: 0,
    pace: 1.18,
    start: 0.45,
    via: [
      [46.75, 20.75],
      [41.0, 16.5],
      [41.25, 11.25],
      [41.0, 5.25],
      [40.25, 4.5],
      [39.0, 4.5],
    ],
    look: [
      [45.3, 15.1],
      [39.9, 1.6],
    ],
  },
  {
    lookId: 'music',
    title: 'Vinyl Club to Stair Hall',
    y: rise,
    pace: 1.14,
    start: 0.38,
    via: [
      [-20.5, -4.5],
      [-16.25, -5.94],
      [-14.72, -7.48],
      [-14.37, -9.17],
      [-13.38, -10.91],
      [-10.35, -10.96],
      [-8.73, -9.85],
      [-7.54, -6.39],
      [-7.55, -0.97],
    ],
    look: [
      [-20.02, -8.06],
      [-4.23, -1.31],
    ],
  },
  {
    lookId: 'design',
    title: 'Commons to Print Works',
    y: rise,
    pace: 1.25,
    start: 0.27,
    via: [
      [22.75, -31.0],
      [26.75, -31.0],
      [29.5, -29.5],
      [30.0, -28.0],
      [30.0, -21.25],
      [26.25, -16.25],
      [20.0, -12.5],
      [18.5, -12.25],
    ],
    look: [
      [22, -27.49],
      [21, -8.23],
    ],
  },
  {
    lookId: 'books',
    title: 'Library to Quiet Wing',
    y: rise,
    pace: 1.04,
    start: 0.76,
    via: [
      [-19.45, -26.5],
      [-19.62, -19.38],
      [-19.65, -14.72],
      [-23.16, -12.72],
      [-36.01, -12.72],
    ],
    look: [
      [-24.1, -22.11],
      [-39.7, -18.3],
    ],
  },
  {
    lookId: 'colour',
    title: 'Print Works to Design Studio',
    y: rise,
    pace: 1.21,
    start: 0.41,
    via: [
      [20.5, 4.5],
      [23.25, 7.25],
      [32.5, 7.0],
      [33.75, 6.25],
      [41.5, 5.25],
      [44.0, 3.0],
    ],
    look: [
      [18.87, -0.52],
      [50.9, 1.33],
    ],
  },
  {
    lookId: 'lunch',
    title: 'Red Lounge to Canteen',
    y: 0,
    pace: 1.08,
    start: 0.81,
    via: [
      [-41.5, -2.5],
      [-39.75, 4.75],
      [-34.0, 10.5],
      [-34.5, 22.25],
      [-35.25, 23.0],
      [-36.5, 22.75],
      [-38.0, 21.5],
      [-43.75, 20.25],
    ],
    look: [
      [-45.78, -5.42],
      [-46.5, 22.8],
    ],
  },
  {
    lookId: 'fitness',
    title: 'Kitchen to Fitness',
    y: rise,
    pace: 1.31,
    start: 0.6,
    via: [
      [43.0, 24.75],
      [38.0, 27.0],
      [30.25, 35.25],
      [21.5, 35.25],
      [20.75, 34.5],
      [20.75, 25.0],
    ],
    look: [
      [45.38, 20.57],
      [23.93, 18.42],
    ],
  },
]
