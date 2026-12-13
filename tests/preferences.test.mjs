import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readPrefs, bind, bindings, keyName, keepRecords } from '../src/game/preferences.ts'
test('Defend against broken and out-of-range saves', () => {
  const defaults = readPrefs(null)
  assert.deepEqual(readPrefs('{!'), defaults)
  assert.deepEqual(readPrefs('null'), defaults)
  const prefs = readPrefs(
    JSON.stringify({
      volume: 3,
      fov: 170,
      sensitivity: -8,
      invert: 'false',
      mode: 'xyz',
      quality: false,
      best: { hard: -13 },
      bindings: { interact: 'Escape' },
    }),
  )
  assert.equal(prefs.volume, 1)
  assert.equal(prefs.fov, 96)
  assert.equal(prefs.sensitivity, 0.15)
  assert.equal(prefs.mode, 'courier')
  assert.equal(prefs.invert, false)
  assert.equal(prefs.best.hard, null)
  assert.equal(prefs.bindings.interact, 'KeyE')
})
test('Binding a duplicate swaps the two actions and reload preserves the complete map', () => {
  const prefs = readPrefs(null)
  assert.ok(bind(prefs.bindings, 'forward', 'KeyE'))
  assert.equal(prefs.bindings.forward, 'KeyE')
  assert.equal(prefs.bindings.interact, 'KeyW')
  assert.ok(bind(prefs.bindings, 'forward', 'KeyZ'))
  assert.ok(!bind(prefs.bindings, 'jump', 'Escape'))
  assert.equal(prefs.bindings.jump, 'Space')
  prefs.mode = 'explore'
  prefs.invert = true
  prefs.best.hard = 119129.1
  assert.deepEqual(readPrefs(JSON.stringify(prefs)), prefs)
  assert.equal(keyName('KeyE'), 'E')
  assert.equal(keyName('ArrowUp'), '↑')
  assert.equal(bindings.forward, 'KeyW')
})
test('A v2 layout made before the camera keeps keys already in use', () => {
  const legacy = { ...bindings, forward: 'KeyP', interact: 'KeyL' }
  delete legacy.camera
  delete legacy.lamp
  const keys = readPrefs(JSON.stringify({ bindings: legacy })).bindings
  assert.equal(keys.forward, 'KeyP')
  assert.ok(keys.camera && keys.camera !== 'KeyP')
  assert.equal(keys.interact, 'KeyL')
  assert.ok(keys.lamp && keys.lamp !== 'KeyL')
  assert.equal(new Set(Object.values(keys)).size, Object.keys(bindings).length)
})
test('Mouse bindings and aim multipliers recover individually from older or damaged saves', () => {
  const prefs = readPrefs(
    JSON.stringify({
      primaryButton: 'sprint',
      middleButton: 'camera',
      secondaryButton: 'toString',
      zoomSensitivity: -3,
      verticalSensitivity: 8,
    }),
  )
  assert.equal(prefs.primaryButton, 'interact')
  assert.equal(prefs.middleButton, 'camera')
  assert.equal(prefs.secondaryButton, 'inspect')
  assert.equal(prefs.zoomSensitivity, 0.1)
  assert.equal(prefs.verticalSensitivity, 2)
  prefs.primaryButton = 'none'
  prefs.secondaryButton = 'crouch'
  assert.deepEqual(readPrefs(JSON.stringify(prefs)), prefs)
})
test('Settings changes preserve faster times set in other tabs in every mode', () => {
  const prefs = readPrefs(null)
  prefs.best.courier = 241100
  prefs.best.expert = 111000
  prefs.best.hard = 500
  const other = readPrefs(null)
  other.best.courier = 220890
  other.best.master = 310000
  other.best.hard = 5000
  keepRecords(prefs, other.best)
  assert.equal(prefs.best.courier, 220890)
  assert.equal(prefs.best.expert, 111000)
  assert.equal(prefs.best.master, 310000)
  assert.equal(prefs.best.hard, 500)
  assert.equal(prefs.best.explore, null)
})
