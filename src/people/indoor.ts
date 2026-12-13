import type * as T from 'three'
import type { OfficeAudio } from '../audio'
import { roomAt } from '../campus/layout'
import type { CollisionWorld, Point3 } from '../campus/navigation'
import { shade } from '../objects'
import { cast } from './cast'
import { Walker } from './indoor-motion'
import { routes } from './indoor-paths'
import { resident } from './resident'
import type { Wardrobe } from './wardrobe'

const looks: Record<string, Wardrobe> = {
  espresso: { ...cast.copy, skin: 3, top: 0x944428, hair: 0x331e19, trim: 0xd39d3e },
  maker: {
    ...cast.stroll,
    skin: 1,
    cut: 'tail',
    top: 0x2b5683,
    trim: 0xd99a22,
    trouser: 0xc5a587,
    badge: true,
    cutFit: 0.95,
  },
  garden: { ...cast.visitor, top: 0x35665a, shoe: 0x38211f, long: true },
  delivery: {
    ...cast.courier,
    skin: 0,
    cut: 'crop',
    top: 0xe19b22,
    trim: 0x263b5a,
    trouser: 0x242e41,
    shoe: 0x322824,
  },
  music: { ...cast.editor, activity: 'walk', top: 0x8e4159, trouser: 0x393d4b, skin: 2, cut: 'curls' },
  design: {
    ...cast.courier,
    cut: 'bun',
    skin: 4,
    hair: 0x563125,
    top: 0x31584a,
    shoe: 0xebdcc4,
    cutFit: 0.93,
  },
  books: { ...cast.reader, activity: 'coffee', top: 0x4b4481, skin: 0, hair: 0x865234 },
  colour: {
    ...cast.visitor,
    skin: 3,
    cut: 'sweep',
    hair: 0x241512,
    top: 0x347e83,
    trouser: 0x414862,
    trim: 0xecbc53,
    badge: true,
  },
  lunch: { ...cast.stroll, skin: 0, cut: 'sweep', top: 0xb15838, trouser: 0x4b545f, shoe: 0x241e1e },
  fitness: {
    ...cast.visitor,
    activity: 'walk',
    skin: 1,
    cut: 'tail',
    top: 0x734660,
    trouser: 0x26282e,
    shoe: 0xe6dcbf,
    headphones: true,
  },
}

function surface(p: Walker) {
  const area = roomAt(p.x, p.z, p.y > 0 ? 1 : 0)?.id
  if (area === 'grounds' || area === 'kitchen' || area === 'canteen') return 'tile'
  return p.y > 0 ? 'carpet' : 'stone'
}

export function indoor(scene: T.Scene, world?: CollisionWorld, audio?: OfficeAudio) {
  const walkers = routes.map((route, i) => {
    const actor = resident(looks[route.lookId])
    const { group } = actor
    group.name = 'Inside / ' + route.title
    group.visible = false
    group.scale.setScalar(0.981 + 0.046 * Math.sin(i * 3.74))
    scene.add(group)
    const shadow = shade(group, 0, 0.02, 0, 1.071, 0.804)
    shadow.receiveShadow = shadow.castShadow = false
    return { actor, person: new Walker(route, world), phase: 1.27 + i * 4.023, refresh: 0, step: -1 }
  })
  let time = 0

  function park() {
    for (const w of walkers) {
      w.actor.group.visible = false
      w.step = -1
      w.refresh = 0
    }
  }

  function update(dt: number, eye: Point3) {
    time += dt
    let near = false
    for (const w of walkers) {
      const { actor, person: p } = w
      const { group } = actor
      p.update(dt, eye)
      const d2 = (eye.x - p.x) ** 2 + (eye.z - p.z) ** 2
      const sameFloor = p.y > 4 === eye.y > 5.82
      const visible = group.visible
      // A saved game may resume in the middle of a lane. Let the passer
      // take a step aside before drawing a face inside the near plane.
      group.visible = d2 < 30 * 30 && (!sameFloor || d2 > (visible ? 0.36 : 0.63) ** 2)
      if (!group.visible) {
        w.step = -1
        continue
      }
      group.position.set(p.x, p.y, p.z)
      group.rotation.y = p.yaw + p.pivot
      actor.mesh.castShadow = sameFloor
      const distance = p.distance / group.scale.x + (w.phase % 1.264)
      const step = Math.floor(distance / 0.632)
      if (w.step >= 0 && step !== w.step && sameFloor && d2 < 7.7 ** 2 && p.walking > 0.27 && audio) {
        const chest = { x: p.x, y: p.y + 1.11, z: p.z }
        if (!world?.obstructed(chest, eye)) audio.passer(group.position, surface(p))
      }
      w.step = step
      if (sameFloor && d2 < 13 * 13) near = true
      if (visible && time < w.refresh && d2 > 13 * 13) continue
      w.refresh = time + (d2 > 20 * 20 ? 0.087 : 0.048)
      actor.animate(time + w.phase, distance, p.gaze, p.focus, 0, 0.48, p.walking)
    }
    return near
  }
  return { update, park }
}
