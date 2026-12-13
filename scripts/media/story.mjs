// Rebuild the HTML edition from the Git-friendly article. Requires Pandoc.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const article = execFileSync('pandoc', ['--from=gfm', '--to=html5', '--wrap=none', 'docs/story.md'], {
  encoding: 'utf8',
})
const [title, intro, film, ...lines] = article.trim().split('\n')
if (!title.startsWith('<h1') || !film.includes('location.webm')) {
  throw Error('Expected title, introduction and trailer link at the top of docs/story.md')
}

const recordings = [
  ['after-five', 'Пластинка «After Five»'],
  ['rain', 'Дождь у окна'],
  ['effects', 'Шаги и предметы'],
]
const players = recordings
  .map(
    ([name, label]) => `
  <label>${label}
    <audio controls preload="none" aria-label="${label}" src="media/audio/${name}.ogg"></audio>
  </label>`,
  )
  .join('')
const content = lines
  .join('\n')
  .replace(/<h2 id="([^"]*)">(\d\d:\d\d)\. (.+?)<\/h2>/g, '<h2 id="$1"><time>$2</time> $3</h2>')
  .replace(
    /<p><img src="([^"]+)" alt="([^"]+)" \/><\/p>/g,
    '<figure><img loading="lazy" src="$1" alt="$2"><figcaption>$2</figcaption></figure>',
  )
  .replace(
    /<p><a href="media\/audio\/after-five.ogg".*?<\/p>/,
    '<section class="sound" id="sound" aria-label="Звуки из игры">' + players + '</section>',
  )

// A data URL keeps subtitles working when opened directly from disk.
const subtitles = readFileSync('docs/media/video/master.ru.vtt').toString('base64')
const template = readFileSync('scripts/media/story-template.html', 'utf8')
const page = template
  .replace('<!--TITLE-->', title.replace('в одном', 'в&nbsp;одном'))
  .replace('<!--INTRO-->', intro)
  .replace('<!--ARTICLE-->', content)
  .replace('VTT_BASE64', subtitles)
if (!page.includes('id="sound"') || !page.includes('<figure>') || !page.includes('<time>')) {
  throw Error('Unexpected article structure')
}
writeFileSync('docs/story.html', page)
