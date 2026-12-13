// Offline guard for broken assets, stale media exports and local Markdown links.
// Run from the repository root. Does not follow or fetch external URLs.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { plots } from '../src/campus/layout.ts'

const read = (file) => readFileSync(file, 'utf8')
function webp(file) {
  const b = readFileSync(file)
  assert.equal(b.toString('ascii', 0, 4), 'RIFF', file)
  assert.equal(b.toString('ascii', 8, 12), 'WEBP', file)
  assert.equal(b.readUInt32LE(4) + 8, b.length, 'Truncated image ' + file)
}

const materials = ['brick', 'carpet', 'leather', 'oak', 'ply', 'stone', 'tile', 'walnut']
for (const material of materials) {
  for (const channel of ['color', 'normal', 'roughness']) {
    webp(join('assets/textures', material, channel + '.webp'))
  }
}
webp('assets/environment/almaty.webp')
const rooms = plots.filter((room) => room.landmark)
const photos = 'assets/clues/courier'
assert.deepEqual(
  readdirSync(photos)
    .filter((f) => f.endsWith('.webp'))
    .sort(),
  rooms.map((r) => r.id + '.webp').sort(),
)
for (const room of rooms) webp(join(photos, room.id + '.webp'))

const docs = readdirSync('docs', { recursive: true })
for (const file of docs) {
  const path = join('docs', file)
  if (file.endsWith('.webp')) webp(path)
  if (file.endsWith('.webm')) assert.equal(readFileSync(path).readUInt32BE(0), 0x1a45dfa3, path)
  if (file.endsWith('.ogg')) assert.equal(readFileSync(path).toString('ascii', 0, 4), 'OggS', path)
}

const article = read('docs/story.html')
const captions = readFileSync('docs/media/video/master.ru.vtt')
assert.ok(article.includes(captions.toString('base64')), 'Stale subtitles. Run npm run story.')
assert.ok(read('licenses/NOTICE.txt').includes(read('LICENSE').trim()), 'Missing project license')
const root = resolve('.') + sep
let links = 0
function link(source, href) {
  if (!href || href.startsWith('#') || /^(https?:|data:|mailto:)/.test(href)) return
  const dest = resolve(dirname(source), decodeURIComponent(href.split(/[?#]/)[0]))
  assert.ok(
    dest.startsWith(root) && existsSync(dest),
    source + ' references a missing or external file ' + href,
  )
  links++
}
for (const file of [...readdirSync('.'), ...docs.map((f) => join('docs', f))]) {
  if (!file.endsWith('.md')) continue
  for (const match of read(file).matchAll(/\]\(([^)]+)\)/g)) link(file, match[1])
}
for (const match of article.matchAll(/(?:src|href|poster)="([^"]+)"/g)) link('docs/story.html', match[1])
for (const match of read('docs/media/story.css').matchAll(/url\(([^)]+)\)/g))
  link('docs/media/story.css', match[1].replace(/['"]/g, ''))
console.log(
  'OK: %d surface sets, %d photo clues, media headers and %d local links.',
  materials.length,
  rooms.length,
  links,
)
