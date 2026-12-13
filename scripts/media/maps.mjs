// Render the same vector sheets as the print edition. The images ship without
// a PDF viewer, and lossless encoding keeps small grid labels sharp.
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const temp = mkdtempSync(join(tmpdir(), 'usb-maps-'))
try {
  mkdirSync('docs/maps', { recursive: true })
  const pdf = join(temp, 'maps.pdf')
  execFileSync(process.execPath, ['scripts/guide.mjs', pdf], { stdio: 'inherit' })
  execFileSync('pdftoppm', ['-scale-to', '2800', '-png', pdf, join(temp, 'floor')])
  for (const page of [1, 2]) {
    const output = 'docs/maps/floor-0' + page + '.webp'
    execFileSync('cwebp', [
      '-lossless',
      '-quiet',
      '-m',
      '5',
      join(temp, 'floor-' + page + '.png'),
      '-o',
      output,
    ])
    console.log(output)
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}
