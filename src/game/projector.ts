import * as T from 'three'
import type { OfficeAudio } from '../audio'
import { painted } from '../materials'
import { part, print } from '../objects'
import type { Station } from './devices'
import { almatyFilm, duration } from './projector-film'
import { projectionLight } from './projector-light'
import { hall, lens, monitor, picture, projectorSpot } from './projector-layout'

function playback(root: T.Group) {
  const map = painted(640, 320, () => {})
  const c = (map.image as HTMLCanvasElement).getContext('2d')!
  const tablet = part(root, monitor.x, monitor.y, monitor.z)
  tablet.rotation.x = monitor.tilt
  print(tablet, map, 0, 0, 0.0265, 0.545, 0.2725, false, true)
  let previous = -2
  return (playing: boolean, seconds: number) => {
    const current = playing ? Math.floor(seconds % duration) : -1
    if (current === previous) return
    previous = current
    const accent = playing ? '#ff8760' : '#ffd17f'
    c.fillStyle = '#101e2a'
    c.fillRect(0, 0, 640, 320)
    c.fillStyle = accent
    c.font = 'bold 31px Menlo,monospace'
    c.fillText('SmArt.Space', 32, 48)
    c.fillText('PROJECTOR', 437, 48)
    c.fillRect(32, 67, 576, 2)
    c.beginPath()
    c.arc(112, 185, 70, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#101f34'
    if (playing) c.fillRect(85, 158, 54, 54)
    else {
      c.beginPath()
      c.moveTo(96, 146)
      c.lineTo(155, 185)
      c.lineTo(96, 224)
      c.fill()
    }
    c.fillStyle = '#ffeece'
    c.font = 'bold 64px DM,Arial,sans-serif'
    c.fillText(playing ? 'Stop film' : 'Play film', 218, 176)
    c.font = '500 35px DM,Arial,sans-serif'
    c.fillStyle = '#adced6'
    const timer = playing ? '0:' + String(current).padStart(2, '0') + ' / 0:' + duration : duration + ' sec'
    c.fillText('Almaty    ' + timer, 218, 251)
    if (playing) {
      c.fillStyle = '#324851'
      c.fillRect(32, 290, 576, 4)
      c.fillStyle = accent
      c.fillRect(32, 290, (576 * current) / duration, 4)
    }
    map.needsUpdate = true
  }
}

export function projector(scene: T.Scene, audio: OfficeAudio): Station {
  const root = part(scene, hall.x, 0, hall.z, hall.yaw)
  const film = almatyFilm()
  const lamp = projectionLight(root, film.map)
  const screen = new T.Mesh(
    new T.PlaneGeometry(picture.w, picture.h),
    new T.MeshBasicMaterial({ map: film.map, toneMapped: false }),
  )
  screen.position.set(picture.x, picture.y, picture.z)
  root.add(screen)
  const label = playback(root)
  const speaker = { x: hall.x - lens.z, y: lens.y, z: hall.z + lens.x }
  let playing = false
  let seconds = 0
  let power = 0
  const colour = new T.Color()
  function step(dt: number, visible: boolean) {
    if (playing) seconds += dt
    root.visible = visible
    if (!visible) return
    label(playing, seconds)
    const frame = film.frame(seconds, playing)
    if (frame) {
      power = frame.power
      colour.copy(frame.wash)
    }
    const brightness = playing ? 0.15 + 0.85 * T.MathUtils.smoothstep(seconds, 0.08, 0.61) : 0.41
    screen.material.color.setScalar(brightness)
    if (playing) lamp.show(seconds, colour, power)
  }
  function set(value: boolean) {
    playing = value
    seconds = 0
    lamp.rig.visible = value
    step(0, root.visible)
  }
  set(false)
  return {
    spot: projectorSpot,
    label: () => (playing ? 'Stop projector' : 'Start projector'),
    sound: 'switch',
    step,
    reset: () => set(false),
    use() {
      set(!playing)
      if (playing) audio.play('projector', speaker, 0.95)
      return {
        type: 'notice',
        text: playing ? 'Now showing · Almaty, a day above the city' : 'Projector off',
      }
    },
  }
}
