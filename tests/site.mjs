// Exercise the actual production bundle under a repository path. Serve no other files.
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'

const body = await readFile('dist/index.html')
const subpath = '/find-the-usb/'
const failed = new Set()
const server = createServer((request, response) => {
  if (request.url !== subpath) {
    failed.add(request.url)
    response.writeHead(404).end()
    return
  }
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(body)
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
try {
  const url = 'http://127.0.0.1:' + server.address().port + subpath
  const engine = process.argv[2] || 'chrome'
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
    const child = spawn(process.execPath, ['tests/' + test + '.mjs', url, engine], { stdio: 'inherit' })
    const [code] = await once(child, 'exit')
    assert.equal(code, 0, test + ' failed in ' + engine)
  }
  assert.deepEqual(
    [...failed].filter((path) => path !== '/favicon.ico'),
    [],
  )
  console.log('PASS ' + url + ' without external asset requests to the server')
} finally {
  server.close()
}
