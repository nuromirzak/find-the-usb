import { type Zone, blueprint } from './kit.ts'
import { plots } from './layout.ts'
import { wayfinding } from './wayfinding.ts'
import { dispatchDesks } from './sorters.ts'
import { shuttlePanels } from './shuttle.ts'
import { outside } from './outside.ts'
import { building } from './shell.ts'
import { reception } from './reception.ts'
import { demo, press } from './districts.ts'
import { studio, blackbox, arena, library } from './events.ts'
import { grounds, motor, tropical } from './hospitality.ts'
import { commons, annex, suites, hub } from './cowork.ts'

import { canteen, lounge, kitchen, family } from './food.ts'
import { freedom, pavilion, expo, american } from './east.ts'
import { vinyl, capsule, archive, gallery } from './west.ts'

import { plaza, landing } from './square.ts'
import { play } from './recreation.ts'
import { gym, workshop } from './workshop.ts'

const builders: Record<string, (zone: Zone) => void> = {
  canteen,
  lounge,
  kitchen,
  family,
  freedom,
  pavilion,
  expo,
  american,
  vinyl,
  capsule,
  archive,
  gallery,
  gym,
  workshop,
  plaza,
  landing,
  play,
  reception,
  demo,
  press,
  studio,
  blackbox,
  arena,
  library,
  grounds,
  motor,
  tropical,
  commons,
  annex,
  suites,
  hub,
}
export function createDrawings() {
  const drawings = building()
  for (const area of plots) {
    const build = builders[area.id]
    if (!build) throw new Error('Missing room ' + area.name)
    drawings.push(blueprint(area, build))
  }
  return [...drawings, ...dispatchDesks(), ...wayfinding(), ...outside(), ...shuttlePanels()]
}
