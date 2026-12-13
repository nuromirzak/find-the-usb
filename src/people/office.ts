import * as T from 'three'
import type { OfficeAudio } from '../audio'
import type { Dynamics } from '../game/dynamics'
import { shade } from '../objects'
import type { CollisionWorld, Point3 } from '../campus/navigation'
import type { Station } from '../game/devices'
import { bodyBounds, team } from './positions'
import { indoor } from './indoor'
import { commuters } from './street'
import { resident } from './resident'

export function residents(scene: T.Scene, collision?: CollisionWorld, sim?: Dynamics, audio?: OfficeAudio) {
  const street = commuters(scene, collision, sim, audio)
  const stations: Station[] = []
  const staff = team.map((p, i) => {
    const actor = resident(p.outfit)
    const { group } = actor
    group.name = p.name
    const scale = p.scale ?? 1
    group.position.set(p.x, p.y, p.z)
    group.rotation.y = p.yaw
    group.scale.setScalar(scale)
    group.visible = false
    scene.add(group)
    const shadow = shade(group, 0, 0.022, p.seat ? 0.44 : 0.023, 1.051, 0.769)
    shadow.castShadow = shadow.receiveShadow = false
    const bounds = bodyBounds(p)
    const body = collision?.slidingBox(bounds, 0)
    const state = {
      p,
      actor,
      body,
      bounds,
      move: sim?.addPanel(bounds),
      station: undefined as Station | undefined,
      pending: false,
      focus: 0,
      turn: 0,
      tilt: 0,
      refresh: 0,
      reply: 0,
      engaged: 0,
      eyes: p.y + (p.seat ? p.seat + 0.764 * scale : 1.593 * scale),
      offset: 1.21 + i * 2.74,
      tempo: 0.93 + 0.117 * Math.sin(i * 1.544),
    }
    const lines = p.lines
    if (lines) {
      state.station = {
        spot: {
          kind: 'person',
          area: p.room,
          x: p.x,
          y: state.eyes - 0.225,
          z: p.z,
          yaw: p.yaw,
          width: 0.513,
          height: 0.872,
          depth: 0.412,
        },
        label: () => 'Talk to ' + p.name,
        sound: 'cloth',
        use: () => {
          state.engaged = 4.6
          const line = lines[state.reply++ % lines.length]
          return { type: 'say', name: p.name, text: line }
        },
      }
      stations.push(state.station)
    }
    return state
  })
  const visitors = indoor(scene, collision, audio)
  let time = 0,
    enabled = true,
    lastShadow = 0
  function place(s: (typeof staff)[number], present: boolean) {
    const x = present ? s.bounds.x : 1000
    if (s.body) s.body.x = x
    s.move?.(x, s.bounds.z)
    if (s.station) s.station.spot.x = present ? s.p.x : 1000
    s.pending = !present
    s.actor.group.visible = present
  }
  function configure(visible: boolean, rain = false) {
    street.configure(visible, rain)
    if (!visible) visitors.park()
    if (visible === enabled) return
    enabled = visible
    // A person returning to an occupied spot waits for the player to leave.
    if (!visible) for (const s of staff) place(s, false)
    lastShadow = -1
  }
  function update(dt: number, eye: Point3) {
    if (!enabled) return false
    time += dt
    const walkingOutside = street.update(dt, eye)
    let nearby = visitors.update(dt, eye) || walkingOutside
    for (const s of staff) {
      const { p, actor } = s
      const dx = eye.x - p.x,
        dz = eye.z - p.z,
        dy = s.eyes - eye.y
      const d2 = dx * dx + dz * dz
      if (s.pending) {
        if (d2 < 0.76 * 0.76 && Math.abs(dy) < 2.1) continue
        place(s, true)
      }
      const wasVisible = actor.group.visible
      actor.group.visible = d2 < 36 * 36 && Math.abs(dy) < 7.25
      if (!actor.group.visible) continue
      actor.mesh.castShadow = p.y > 4 === eye.y > 5.82
      if (d2 < 12 * 12 && Math.abs(dy) < 3) nearby = true
      if (wasVisible && s.refresh > time && d2 > 11 * 11) continue
      s.refresh = time + (d2 > 18 * 18 ? 0.156 : 0.091)
      s.engaged = Math.max(0, s.engaged - dt)
      const dist = Math.sqrt(d2)
      const angle = Math.atan2(dx, dz) - p.yaw
      const yaw = Math.atan2(Math.sin(angle), Math.cos(angle))
      const pitch = T.MathUtils.clamp(Math.atan2(dy, dist), -0.407, 0.583)
      const watching =
        !!p.lines && (s.engaged > 0 || (dist < 4.07 && Math.abs(yaw) < 1.23 && Math.abs(dy) < 1.06))
      const smooth = 1 - Math.exp(-5.6 * dt)
      s.focus += ((watching ? 1 : 0) - s.focus) * smooth
      if (watching) {
        s.turn += (T.MathUtils.clamp(yaw, -1.03, 1.03) - s.turn) * smooth
        s.tilt += (pitch - s.tilt) * smooth
      }
      const nod = s.engaged > 0 ? Math.sin(s.engaged * 6.3) * 0.052 : 0
      actor.animate(
        time * s.tempo + s.offset,
        0,
        s.turn,
        s.focus,
        s.tilt + nod,
        p.seat && p.seat / (p.scale ?? 1),
      )
    }
    if (nearby && time - lastShadow > 0.164) {
      lastShadow = time
      return true
    }
    return false
  }
  function park() {
    visitors.park()
    street.park()
  }
  return { stations, configure, update, park }
}
