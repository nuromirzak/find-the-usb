// Run after vite build. Keep the playable index.html independent of the extras.
import { accessSync, cpSync, readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'

accessSync('dist/index.html')
const origin = 'https://github.com/' + (process.env.GITHUB_REPOSITORY || 'nuromirzak/find-the-usb')
for (const dir of ['media', 'maps', 'guides/images', 'tour', 'sounds']) {
  cpSync('docs/' + dir, 'dist/docs/' + dir, {
    recursive: true,
    filter: (path) => !path.split('/').some((part) => part.startsWith('.')),
  })
}
const article = readFileSync('docs/story.html', 'utf8').replace(
  /href="([.\w/-]+\.md)"/g,
  (_, file) => 'href="' + origin + '/blob/main/' + posix.join('docs', file) + '"',
)
writeFileSync('dist/docs/story.html', article)
writeFileSync('dist/.nojekyll', '')
console.log('Prepared game, story, videos, gallery, soundboard and tour for Pages.')
