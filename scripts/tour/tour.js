const el = (id) => document.getElementById(id)
const { data, stairs } = JSON.parse(el('data').textContent)
el('data').remove()
const visited = new Set()
const limit = (v, low, high) => Math.min(high, Math.max(low, v))
const sequence =
  'reception expo blackbox motor grounds play arena freedom pavilion workshop family hub lounge canteen american plaza landing studio demo suites tropical capsule archive library commons annex gallery press gym kitchen vinyl street'.split(
    ' ',
  )
const views = sequence.map((id) => data.find((p) => p.id === id))
const plan = el('plan')
let index = 0
let yaw = 0,
  pitch = 0,
  zoom = 1
let selecting = 0
let redraw = 0
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const pad = (n) => String(n).padStart(2, '0')
const faces = [
  '',
  'rotateY(-90deg)',
  'rotateY(180deg)',
  'rotateY(90deg)',
  'rotateX(-90deg)',
  'rotateX(90deg)',
]
function show() {
  redraw = 0
  const distance = Math.min(innerWidth * 1.18, Math.max(innerHeight * 0.75, innerWidth * 0.485)) * zoom
  el('space').style.perspective = distance + 'px'
  el('cube').style.transform =
    'translateZ(' + distance + 'px) rotateX(' + pitch + 'deg) rotateY(' + yaw + 'deg)'
  const heading = ((Math.round(yaw - (views[index].yaw * 180) / Math.PI) % 360) + 360) % 360
  el('pointer').style.transform = 'rotate(' + -heading + 'deg)'
  el('angle').textContent = String(heading).padStart(3, '0') + '°'
  el('out').disabled = zoom <= 0.69
  el('in').disabled = zoom >= 2.15
}
function change(dx = 0, dy = 0, amount = 1) {
  el('hint').style.opacity = 0
  yaw = (yaw + dx) % 360
  pitch = limit(pitch + dy, -89.9, 89.9)
  zoom = limit(zoom * amount, 0.69, 2.15)
  if (!redraw) redraw = requestAnimationFrame(show)
}
function center() {
  yaw = 0
  pitch = views[index].id === 'reception' ? 4 : 0
  zoom = 1
  show()
}
async function openRoom(number) {
  const id = ++selecting
  const dest = (number + views.length) % views.length
  const place = views[dest]
  const images = place.faces.map((face, i) => {
    const im = new Image()
    im.alt = ''
    im.style.transform = faces[i] + ' translateZ(-576px)'
    im.src = face
    return im
  })
  await Promise.all(images.map((image) => image.decode()))
  if (selecting !== id) return
  index = dest
  visited.add(place.id)
  try {
    history.replaceState(null, '', '#' + place.id)
  } catch {
    // Some file viewers restrict History. Navigation works without a fragment.
  }
  el('count').textContent = 'Открыто ' + visited.size + ' из ' + views.length
  el('cube').replaceChildren(...images)
  el('scene').dataset.place = place.id
  el('floor').textContent = place.id === 'street' ? 'Улица' : 'Этаж 0' + (place.level + 1)
  el('area').textContent = place.notes[0]
  el('title').textContent = place.name
  el('note').textContent = place.notes[1]
  el('index').textContent = pad(index + 1)
  center()
  if (!reduced)
    el('space').animate([{ opacity: 0.48 }, { opacity: 1 }], { duration: 210, easing: 'ease-out' })
}
function renderMap(level) {
  const rooms = el('rooms')
  rooms.replaceChildren()
  el('first').setAttribute('aria-pressed', String(level === 0))
  el('second').setAttribute('aria-pressed', String(level === 1))
  const layout = (b, x, z, w, d) => {
    b.style.left = ((58 + x - w / 2) / 116) * 100 + '%'
    b.style.top = ((38.5 + z - d / 2) / 86.5) * 100 + '%'
    b.style.width = (w / 116) * 100 + '%'
    b.style.height = (d / 86.5) * 100 + '%'
    rooms.append(b)
  }
  for (const s of stairs)
    layout(document.createElement('i'), s.x, (s.top + s.foot) * 0.5, s.w, s.foot - s.top)
  views.forEach((p, i) => {
    if (p.level !== level) return
    const b = document.createElement('button')
    b.textContent = p.name
    b.title = p.notes[0]
    b.dataset.area = p.id
    if (visited.has(p.id)) b.dataset.seen = '1'
    if (index === i) b.className = 'active'
    b.onclick = () => {
      plan.close()
      openRoom(i)
    }
    layout(b, p.x, p.z, p.width, p.depth)
  })
}
function toggleMap() {
  if (plan.open) return plan.close()
  renderMap(views[index].level)
  plan.showModal()
}
const scene = el('scene')
const drag = new Map()
const span = () => {
  const [a, b] = [...drag.values()]
  return Math.max(10, Math.hypot(a.x - b.x, a.y - b.y))
}
scene.onpointerdown = (e) => {
  if (e.button !== 0) return
  scene.setPointerCapture(e.pointerId)
  drag.set(e.pointerId, { x: e.clientX, y: e.clientY })
}
scene.onpointermove = (e) => {
  const last = drag.get(e.pointerId)
  if (!last) return
  const gap = drag.size === 2 ? span() : 0
  drag.set(e.pointerId, { x: e.clientX, y: e.clientY })
  const scale = 91 / Math.min(innerWidth, innerHeight) / zoom
  if (gap) change(0, 0, span() / gap)
  else change((last.x - e.clientX) * scale, (e.clientY - last.y) * scale)
}
scene.onlostpointercapture = scene.onpointercancel = scene.onpointerup = (e) => drag.delete(e.pointerId)
scene.onwheel = (e) => {
  if (e.ctrlKey || e.metaKey) return
  e.preventDefault()
  change(0, 0, Math.exp(-limit(e.deltaY * (e.deltaMode ? 20 : 1), -130, 130) * 0.0016))
}
scene.ondblclick = center
el('prev').onclick = () => openRoom(index - 1)
el('next').onclick = () => openRoom(index + 1)
el('center').onclick = center
el('in').onclick = () => change(0, 0, 1.2)
el('out').onclick = () => change(0, 0, 1 / 1.2)
el('map').onclick = toggleMap
el('first').onclick = () => renderMap(0)
el('second').onclick = () => renderMap(1)
el('close').onclick = () => plan.close()
plan.onclick = (e) => {
  if (e.target !== plan) return
  const { left, top, right, bottom } = plan.getBoundingClientRect()
  if (e.x < left || e.x > right || e.y < top || e.y > bottom) plan.close()
}
el('full').hidden = !document.fullscreenEnabled
el('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    el('full').hidden = true
  }
}
window.onresize = show
window.onkeydown = (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey) return
  if (e.code === 'KeyM' && !e.repeat) {
    e.preventDefault()
    toggleMap()
    return
  }
  if (plan.open) return
  switch (e.code) {
    case 'KeyF':
      if (!e.repeat) el('full').click()
      break
    case 'ArrowLeft':
      change(-5 / zoom)
      break
    case 'ArrowRight':
      change(5 / zoom)
      break
    case 'ArrowUp':
      change(0, 5 / zoom)
      break
    case 'ArrowDown':
      change(0, -5 / zoom)
      break
    case 'PageDown':
      if (!e.repeat) openRoom(index + 1)
      break
    case 'PageUp':
      if (!e.repeat) openRoom(index - 1)
      break
    case 'Equal':
      change(0, 0, 1.15)
      break
    case 'Minus':
      change(0, 0, 1 / 1.15)
      break
    case 'Digit0':
      center()
      break
    default:
      return
  }
  e.preventDefault()
}
const selectHash = () =>
  openRoom(
    Math.max(
      0,
      views.findIndex((place) => location.hash === '#' + place.id),
    ),
  )
window.addEventListener('hashchange', selectHash)
selectHash()
setTimeout(() => (el('hint').style.opacity = 0), 6000)
