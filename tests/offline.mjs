// No server or debug API. Use the same standalone file as the player.
import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const url = pathToFileURL(process.env.BUILD ?? 'dist/index.html').href
for (const engine of process.argv[2] ? [process.argv[2]] : ['chrome', 'firefox']) {
  for (const test of [
    'smoke',
    'tickets',
    'rounds',
    'leisure',
    'tennis',
    'devices',
    'projector',
    'camera',
    'conversations',
    'street',
    'daylight',
    'seated',
  ]) {
    const { status } = spawnSync(process.execPath, ['tests/' + test + '.mjs', url, engine], {
      stdio: 'inherit',
    })
    assert.equal(status, 0, test + ' failed on ' + engine)
  }
}
