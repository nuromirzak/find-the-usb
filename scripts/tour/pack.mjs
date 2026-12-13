// Usage: node scripts/tour/pack.mjs directory Tour.html [--linked]
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { views } from './views.mjs'
import { plots, stairs } from '../../src/campus/layout.ts'
const [, , source, file] = process.argv
const linked = process.argv.includes('--linked')
function face(id, side) {
  const path = join(source, id + '-' + side + '.webp')
  const bytes = readFileSync(path)
  if (linked) return relative(dirname(file), path).split(sep).join('/')
  return 'data:image/webp;base64,' + bytes.toString('base64')
}
const local = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')
const notes = JSON.parse(local('./notes.json'))
const font = readFileSync(
  'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff2',
).toString('base64')
const license = readFileSync('node_modules/@fontsource/barlow-condensed/LICENSE', 'utf8')
const data = views.map((v) => {
  if (!notes[v.id]) throw Error(v.id)
  const item = plots.find((p) => p.id === v.id) ?? { w: 35, d: 5 }
  const faces = Array.from({ length: 6 }, (_, i) => face(v.id, i))
  return { ...v, notes: notes[v.id], width: item.w, depth: item.d, faces }
})
const html = local('./tour.html')
  .replace('/*TOUR_CSS*/', () => local('./tour.css').replace('BARLOW_DATA', font))
  .replace('/*TOUR_JS*/', () => local('./tour.js'))
  .replace('/*TOUR_SCENES*/', () => JSON.stringify({ data, stairs }).replaceAll('<', '\\u003c'))
  .replace('<!--OFL-->', () => '<!--\n' + license + '\n-->')
writeFileSync(file, html)
console.log(data.length, 'panoramas,', Buffer.byteLength(html), 'bytes')
