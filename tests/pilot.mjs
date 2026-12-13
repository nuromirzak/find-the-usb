import { team, bodyBounds } from '../src/people/positions.ts'
import { SlidingPane } from '../src/campus/motion.ts'
import { CollisionWorld, Walker } from '../src/campus/navigation.ts'
import { start, laptop } from '../src/campus/districts.ts'
import { generateCase } from '../src/game/case.ts'
import { buildGrid } from './route-map.mjs'
import assert from 'node:assert/strict'
const gain = 0.00216
// Prepare a list of actions for the actual input handlers. Running a copy of
// Walker in Node lets the pilot anticipate inertia without a runtime debug API.
export function pilot(grid = buildGrid()) {
  const world = new CollisionWorld(grid.drawings.flatMap((d) => d.blocks))
  for (const person of team) world.slidingBox(bodyBounds(person), 0)
  const doors = grid.drawings.flatMap((d) => d.doors).map((gate) => new SlidingPane(gate, world))
  let p
  let events = []
  let travel = 0
  function reset() {
    p = new Walker(world)
    p.place(start.x, start.y, start.z, start.yaw, start.pitch)
    for (const door of doors) door.reset(p)
    events = []
    travel = 0
  }
  reset()
  function look(yaw, pitch) {
    const x = Math.round((p.yaw - yaw) / gain)
    const y = Math.round((p.pitch - pitch) / gain)
    events.push(['look', x, y])
    p.look(x * gain, y * gain)
  }
  function face(target) {
    const dx = target.x - p.x,
      dz = target.z - p.z
    look(Math.atan2(-dx, -dz), Math.atan2(target.y - p.eye, Math.hypot(dx, dz)))
  }
  function wait(ms, walking = false) {
    const milliseconds = Math.round(ms)
    if (!milliseconds) return
    events.push([walking ? 'move' : 'wait', milliseconds])
    for (let i = 0; i < milliseconds; i += 100) {
      const dt = Math.min(100, milliseconds - i) / 1000
      for (const door of doors) door.advance(dt, p)
      p.update(dt, {
        forward: walking ? 1 : 0,
        right: 0,
        sprint: walking,
      })
    }
  }
  function go(goal) {
    const dx = goal.x - p.x,
      dz = goal.z - p.z
    const distance = Math.hypot(dx, dz)
    if (distance < 0.04) return
    travel += distance
    look(Math.atan2(-dx, -dz), -0.094)
    wait((distance * 1000) / 5.28, true)
    wait(400)
  }
  function follow(site) {
    const flood = grid.flood(p)
    const approach = site.view
      ? { id: grid.nearest(site.view), focus: site.view.focus, stand: site.view }
      : site === 'laptop'
        ? { id: grid.nearest(start), focus: laptop, stand: start }
        : flood.approach(site)
    assert.ok(approach, 'No stand for ' + JSON.stringify(site))
    const path = flood.path(approach.id)
    assert.ok(path, 'No path to room')
    const waypoints = grid.simplify(path)
    for (const waypoint of waypoints.slice(1)) {
      go(waypoint)
      assert.ok(
        Math.hypot(waypoint.x - p.x, waypoint.z - p.z) < 0.11,
        JSON.stringify({ site, waypoint, where: [p.x, p.y, p.z] }),
      )
    }
    face(approach.focus)
    wait(100)
    return { site, focus: approach.focus, steps: waypoints.length, travel, events: drain() }
  }
  function drain() {
    const list = events
    events = []
    return list
  }
  function scenario(level, kind, previous = -1) {
    for (let seed = 1; seed < 20000; seed++) {
      const file = generateCase(seed, grid.sites, previous)
      const spot = grid.sites[file.target]
      if ((spot.y > 5 ? 2 : 1) === level && (!kind || spot.kind === kind)) return { seed, file, spot }
    }
    throw new Error('Seed not found')
  }
  return {
    grid,
    look,
    face,
    wait,
    go,
    follow,
    reset,
    drain,
    scenario,
    get player() {
      return p
    },
  }
}

export function virtualTime() {
  let now = 0
  let requests = []
  performance.now = () => now
  window.requestAnimationFrame = (callback) => requests.push(callback)
  HTMLCanvasElement.prototype.requestPointerLock = undefined
  const key = (code, down) =>
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, cancelable: true }))
  const tick = (ms) => {
    do {
      const delta = Math.min(ms, 100)
      const queue = requests
      requests = []
      now += delta
      for (const callback of queue) callback(now)
      ms -= delta
    } while (ms > 0.0001)
  }
  const look = (x, y) => {
    document.querySelector('canvas').dispatchEvent(new MouseEvent('mousedown', { button: 0 }))
    const event = new MouseEvent('mousemove')
    Object.defineProperties(event, { movementX: { value: x }, movementY: { value: y } })
    document.dispatchEvent(event)
    window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
  }
  function begin(btn, seed) {
    const roll = Math.random
    Math.random = () => seed / 4294967296
    document.getElementById(btn).click()
    Math.random = roll
    tick(20)
  }
  function perform(events) {
    for (const [type, a, b] of events) {
      if (type === 'wait') tick(a)
      else if (type === 'look') look(a, b)
      else if (type === 'move') {
        key('ShiftLeft', true)
        key('KeyW', true)
        tick(a)
        key('KeyW', false)
        key('ShiftLeft', false)
      } else if (type === 'key') {
        key(a, true)
        tick(b || 20)
        key(a, false)
      } else if (type === 'click') {
        document.querySelector(a).click()
        tick(30)
      }
    }
    const hint = document.getElementById('prompt').hidden ? '' : document.getElementById('action').textContent
    const room = document.getElementById('location').dataset.room
    return {
      hint,
      room,
      phase: document.body.dataset.state,
      time: document.getElementById('time').textContent,
    }
  }
  function skipTime(ms) {
    now += ms
    tick(0)
  }
  window.pilot = { tick, key, look, begin, perform, skipTime }
}
