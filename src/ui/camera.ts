import { matchView, filmRatio, lens, type Sight } from '../game/viewpoints'
import { keyName, type Preferences } from '../game/preferences'
import { roomAt, outsideBuilding } from '../campus/layout'
import { type Session } from '../game/case'
import { el } from './settings'
import './camera.css'

const prints = import.meta.glob<string>('../../assets/clues/courier/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
export function proofImage(area: string) {
  return prints['../../assets/clues/courier/' + area + '.webp']
}

type Photo = { name: string; url: string; file: string }
export function pocketCamera(
  canvas: HTMLCanvasElement,
  game: Session,
  prefs: Preferences,
  closeAlbum: () => void,
  expose: (success: boolean) => void,
) {
  const finder = el('finder')
  const book = el('album') as HTMLDialogElement
  const ref = el('compare') as HTMLImageElement
  const frame = el('camera-frame')
  const display = el('camera-message')
  const count = el('film-count')
  const flash = el('shutter')
  const gallery: Photo[] = []
  let active = false,
    queued = false
  let lastPhoto = -Infinity,
    index = 0,
    counter = 0
  let missed = ''
  let height = 0
  const name = (id: keyof Preferences['bindings']) => keyName(prefs.bindings[id])
  function syncLens() {
    const nextHeight = Math.min(innerHeight * 0.8, (innerWidth * 0.907) / filmRatio)
    if (height !== nextHeight) {
      height = nextHeight
      frame.style.height = height + 'px'
    }
    // Crop the centre of the actual framebuffer to 3:2, keeping the
    // photographed vertical field identical across aspect ratios.
    return (360 / Math.PI) * Math.atan((Math.tan((lens * Math.PI) / 360) * innerHeight) / height)
  }
  function showPhoto(position: number) {
    if (!gallery.length) return
    index = (position + gallery.length) % gallery.length
    const photo = gallery[index]
    const picture = el('album-frame') as HTMLImageElement
    picture.src = photo.url
    picture.alt = photo.name
    el('album-position').textContent = index + 1 + ' / ' + gallery.length + '    ·    ' + photo.name
    const save = el('download') as HTMLAnchorElement
    save.href = photo.url
    save.download = photo.file
    for (const id of ['prev-frame', 'next-frame']) (el(id) as HTMLButtonElement).disabled = gallery.length < 2
  }
  function album() {
    el('album-empty').hidden = !!gallery.length
    el('album-panel').hidden = !gallery.length
    showPhoto(gallery.length - 1)
    book.showModal()
  }
  function exit() {
    book.close()
    closeAlbum()
  }
  book.oncancel = (e) => {
    e.preventDefault()
    exit()
  }
  el('leave-album').onclick = exit
  el('prev-frame').onclick = () => showPhoto(index - 1)
  el('next-frame').onclick = () => showPhoto(index + 1)
  book.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === prefs.bindings.notes) {
      if (!e.repeat) exit()
    } else if (e.code === 'ArrowLeft') showPhoto(index - 1)
    else if (e.code === 'ArrowRight') showPhoto(index + 1)
    else return
    e.preventDefault()
  }
  function set(on: boolean) {
    active = on
    queued = false
    finder.hidden = !on
    if (!on) return
    syncLens()
    const photo = game.photo
    ref.hidden = !photo
    if (photo) ref.src = proofImage(photo.id)
    syncControls()
    count.textContent = gallery.length + ' / 8'
    lastPhoto = -Infinity
    flash.hidden = true
    missed = ''
  }
  function syncControls() {
    if (!active) return
    const photo = game.photo
    el('camera-controls').innerHTML = `<span><kbd>${name('interact')}</kbd> Shutter</span>
      <span><kbd>${name('inspect')}</kbd> ${photo ? 'Compare' : 'Zoom'}</span>
      <span><kbd>${name('notes')}</kbd> Album</span>
      <span><kbd>${name('camera')}</kbd> Close</span>`
  }
  function update(p: Sight, held: boolean, now: number) {
    const proof = game.photo
    const alignment = proof ? matchView(proof, p) : undefined
    const status = alignment?.hint ?? 'Pocket camera'
    const msg = now - lastPhoto < 1520 ? missed : status
    if (display.textContent !== msg) display.textContent = msg
    finder.classList.toggle('matched', !!alignment?.matched)
    if (proof) ref.classList.toggle('overlay', held)
    if (now - lastPhoto > 112) flash.hidden = true
  }
  function shutter() {
    if (performance.now() - lastPhoto > 330) queued = true
  }
  // Read only after a render. A WebGL canvas may already be cleared by the
  // browser on a key event, and preserving every frame wastes GPU bandwidth.
  function afterRender(p: Sight, now: number) {
    if (!active || !queued) return
    queued = false
    const dest = document.createElement('canvas')
    const h = (height * canvas.height) / innerHeight,
      w = h * filmRatio
    dest.width = Math.min(1440, Math.round(w))
    dest.height = Math.round(dest.width / filmRatio)
    const context = dest.getContext('2d')!
    context.imageSmoothingQuality = 'high'
    context.drawImage(
      canvas,
      (canvas.width - w) / 2,
      (canvas.height - h) / 2,
      w,
      h,
      0,
      0,
      dest.width,
      dest.height,
    )
    const floor = p.eye > 5.4 ? 1 : 0
    const location = roomAt(p.x, p.z, floor)
    const street = outsideBuilding(p.x, p.z)
    const label = '0' + (floor + 1) + ' / ' + (location?.name ?? (street ? 'Almaty Towers' : 'Gallery'))
    counter++
    gallery.push({
      name: label,
      url: dest.toDataURL('image/jpeg', 0.93),
      file:
        'Almaty-' +
        (location?.id ?? (street ? 'street' : 'hall')) +
        '-' +
        String(counter).padStart(3, '0') +
        '.jpg',
    })
    if (gallery.length > 8) gallery.shift()
    count.textContent = gallery.length + ' / 8'
    lastPhoto = now
    flash.hidden = false
    const required = game.photo
    const ok = game.photograph(p)
    missed = ok ? 'Delivery confirmed' : required ? matchView(required, p).hint : 'Saved in album'
    display.textContent = missed
    expose(ok)
  }
  return {
    set,
    update,
    afterRender,
    shutter,
    syncLens,
    syncControls,
    album,
    get active() {
      return active
    },
    get comparing() {
      return !!game.photo
    },
  }
}
