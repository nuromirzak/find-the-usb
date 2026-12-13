import { team, bodyBounds } from '../src/people/positions.ts'
import { rise } from '../src/campus/kit.ts'
import { start } from '../src/campus/districts.ts'
import { halfDepth, halfWidth, stairs } from '../src/campus/layout.ts'
import { groundAt, CollisionWorld } from '../src/campus/navigation.ts'
import { createDrawings } from '../src/campus/build.ts'

// The route planner runs outside the browser, using the same walkable geometry
// as the game. Test inputs only use the resulting turns and walking durations.
export function buildGrid(spacing = 0.2, radius = 0.278) {
  const drawings = createDrawings()
  const world = new CollisionWorld([...drawings.flatMap((d) => d.blocks), ...team.map(bodyBounds)])
  // Explicit stepped floor sections are traversable at their reached height.
  // Stacked filing cabinets remain obstacles.
  const platforms = new CollisionWorld(drawings.flatMap((d) => d.decks))
  const sites = drawings.flatMap((d) => d.sites)
  const clues = drawings.flatMap((d) => d.clues)
  const width = Math.ceil((2 * halfWidth) / spacing) + 1
  const depth = Math.ceil((2 * halfDepth) / spacing) + 1
  const stride = width * depth
  const total = stride * 2
  const heights = new Float32Array(total).fill(-1)
  function index(x, z, hint) {
    const level = groundAt(x, z, hint) > rise / 2 ? 1 : 0
    return (
      Math.round((z + halfDepth) / spacing) * width + Math.round((x + halfWidth) / spacing) + level * stride
    )
  }
  function point(i) {
    return {
      x: (i % width) * spacing - halfWidth,
      z: Math.floor((i % stride) / width) * spacing - halfDepth,
      y: heights[i],
    }
  }
  for (let i = 0; i < total; i++) {
    const { x, z } = point(i)
    const y = groundAt(x, z, i >= stride ? rise : 0)
    if (y > rise / 2 !== i >= stride) continue
    // Walk ordinary stairs during end-to-end tests. The belts, which change
    // player speed, are tested separately on both sides.
    if (Math.abs(x) > 3.38 && Math.abs(x) < 5.38 && z > 7.4 && z < 21.65) continue
    const deck = platforms.base(x, z, y, 0.78, y)
    const up = world.base(x, z, deck, 0.203, deck)
    if (world.free(x, up, z, radius)) heights[i] = up
  }
  function nearest(p, limit = 1.5) {
    const zero = index(p.x, p.z, p.y)
    let candidate = -1,
      dist = Infinity
    for (let j = -Math.ceil(limit / spacing); j <= Math.ceil(limit / spacing); j++) {
      for (let i = -Math.ceil(limit / spacing); i <= Math.ceil(limit / spacing); i++) {
        const id = zero + j * width + i
        if (id < 0 || id >= total || heights[id] < 0) continue
        const q = point(id)
        const d = Math.hypot(q.x - p.x, q.z - p.z, q.y - p.y)
        if (d <= limit && d < dist) {
          candidate = id
          dist = d
        }
      }
    }
    return candidate
  }
  function flood(p = start) {
    const queue = new Uint32Array(total)
    const parent = new Int32Array(total).fill(-1)
    const cost = new Int32Array(total)
    const zero = nearest(p)
    if (zero < 0) throw new Error('Invalid source ' + JSON.stringify(p))
    let head = 0,
      tail = 1
    queue[0] = zero
    parent[zero] = zero
    function visit(from, id) {
      if (parent[id] !== -1 || heights[id] < 0) return
      if (Math.abs(heights[id] - heights[from]) > 0.213) return
      parent[id] = from
      cost[id] = cost[from] + 1
      queue[tail++] = id
    }
    while (head < tail) {
      const id = queue[head++]
      visit(id, id + 1)
      visit(id, id - 1)
      visit(id, id + width)
      visit(id, id - width)
      if (heights[id] > 2.2 && heights[id] < 3.2) {
        const next = id + (id >= stride ? -stride : stride)
        visit(id, next + width)
        visit(id, next - width)
      }
    }
    function path(id) {
      if (parent[id] === -1) return null
      const list = []
      while (id !== zero) {
        list.push(point(id))
        id = parent[id]
      }
      list.push(point(zero))
      return list.reverse()
    }
    function approach(site) {
      const forward = Math.sin(site.yaw)
      const down = Math.cos(site.yaw)
      const feet = site.y > rise ? rise : 0
      const elevation =
        site.kind === 'page' || site.kind === 'van' || site.kind === 'cup'
          ? 0.21
          : site.kind === 'drawer'
            ? 0.145
            : 0.07
      let best
      let paths = 0
      for (const d of [0.98, 1.12, 0.82, 1.25, 0.7, 1.39]) {
        for (const slide of [0, 0.18, -0.18, 0.36, -0.36]) {
          const x = site.x + d * forward + slide * down
          const z = site.z + d * down - slide * forward
          const id = index(x, z, feet)
          if (parent[id] < 0 || !Number.isFinite(heights[id])) continue
          const stand = point(id)
          const eye = { ...stand, y: stand.y + 1.62 }
          const focus = { ...site, y: site.y + elevation }
          const distance = Math.hypot(eye.x - site.x, eye.y - focus.y, eye.z - site.z)
          if (distance > 1.96 || world.obstructed(eye, focus, 0.01)) continue
          const stable = !world.obstructed(eye, { ...focus, y: site.y + 0.051 }, 0.01)
          const rank = cost[id] * 0.002 + Math.abs(d - 1) + Math.abs(slide) * 0.45 + (stable ? 0 : 1)
          paths++
          if (!best || rank < best.rank)
            best = { id, stand, eye, focus, distance, rank, route: cost[id] * spacing }
        }
      }
      if (best) best.paths = paths
      return best
    }
    return { parent, path, approach, reachable: tail, cost }
  }
  function direct(a, b, padding = radius - 0.008) {
    const length = Math.hypot(a.x - b.x, a.z - b.z)
    const n = Math.ceil(length / 0.079)
    let h = a.y
    for (let i = 1; i <= n; i++) {
      const t = i / n
      const x = a.x * (1 - t) + b.x * t,
        z = a.z * (1 - t) + b.z * t
      const y = groundAt(x, z, h)
      if (Math.abs(x) > 3.38 && Math.abs(x) < 5.38 && z > 7.4 && z < 21.65) return false
      if (Math.abs(y - h) > 1) return false
      const next = world.base(x, z, h, 0.203, y)
      if (Math.abs(next - h) > 0.235) return false
      h = next
      if (!world.free(x, h, z, padding)) return false
    }
    return Math.abs(h - b.y) < 0.21
  }
  function simplify(path) {
    const out = [path[0]]
    for (let i = 0; i < path.length - 1;) {
      let j = path.length - 1
      while (j > i + 1 && !direct(path[i], path[j])) j--
      out.push(path[j])
      i = j
    }
    return out
  }
  return { world, drawings, sites, clues, nearest, index, point, spacing, heights, flood, direct, simplify }
}
