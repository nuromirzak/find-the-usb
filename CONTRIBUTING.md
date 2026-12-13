# Contributing to Find the USB

Start with the [player guide](docs/player-guide.en.md), the [asset inventory](ASSETS.md) or the [development diary in Russian](docs/story.md). The release has one game entry point, one offline build and separate optional documentation media.

## Build locally

Use Node.js 24 and npm. The first install fetches locked dependencies.

```sh
npm ci
npm run dev
```

For an offline release, run the following from the project directory.

```sh
npm run check:assets
npm test
npm run build
npm run preview
```

The single-file build embeds scripts, styles, fonts, material maps, artwork and the licence texts. No runtime API key, service or account is required. A relative base allows hosting under a subdirectory. The [Pages workflow](.github/workflows/pages.yml) checks every push to main, builds the game, runs `npm run site` and deploys the result to GitHub Pages. You can also start it manually. Set Pages to GitHub Actions in your repository before deploying. The review workflow runs checks for pull requests and other branches without publishing.

Run `npm run tour` to update the linked 360° viewer, or `npm run tour:offline` after building to embed all 192 faces in one offline file. Run `npm run audio:web` to render the 52 browser samples. The [cost audit](docs/cost.md) works offline with `npm run cost`.

## Test and maintain

Install desktop Chrome and the Playwright release of Firefox for browser checks. Build first. See [verification](docs/verification.md) for individual scenarios and how to interpret the results.

```sh
npx playwright install firefox
npm run test:offline
npm run test:chrome
npm run test:firefox
npm run test:scene
```

- The floor model starts in [layout.ts](src/campus/layout.ts) and [build.ts](src/campus/build.ts). Keep visible geometry, blockers, support surfaces and interaction points aligned. Changing a holder's identity or order can invalidate saves.
- The investigation is in [case.ts](src/game/case.ts), [transfer.ts](src/game/transfer.ts) and [courier.ts](src/game/courier.ts). The [journal](src/ui/journal.ts) shows the player's evidence.
- After changing a landmark or a doorway, review the camera positions in [viewpoints.ts](src/game/viewpoints.ts). Run `npm run prints` to redraw the 27 reference images in Chrome. Run `node scripts/guide.mjs Floor-Guide.pdf` to rebuild the two-page printable map.

### Change a hiding place

Start with a `.site(...)` call in [events.ts](src/campus/events.ts). A site uses the local space of its parent, including rotation. Place the base on a solid surface and leave a clear approach for a standing player. A searchable room needs six sites for the six possible labels. Replace a site in place to preserve that count. To add a whole new area, register the plot and its landmark, build the area in the campus, provide six sites and a viewpoint, then update the map, tour, print and coverage checks. Rebuild the photos after moving furniture. Run the scene checks to catch a drawer or a label hidden behind another object.

### Build the optional 360° tour

The tour is an independent, Russian-captioned viewer. Its 32 panoramas come from six high-quality render passes at each site. The capture script uses a temporary Vite server on loopback. The packer embeds the renders and the local font in a single HTML file. The game can run without these images.

```sh
node scripts/tour/capture.mjs dist/faces
node scripts/tour/pack.mjs dist/faces dist/Tour-360.html
node scripts/tour/check.mjs dist/Tour-360.html chrome
node scripts/tour/check.mjs dist/Tour-360.html firefox
```

Drag to turn, scroll to zoom, press M for the plan and Page Up or Page Down to switch views. A URL fragment such as `#commons` opens a particular room. The faces are static and may have slight lighting differences at the joins. Use the playable game to walk and interact. The next production build replaces the contents of `dist`, so copy the tour out before rebuilding.


## Maintain documentation and media

The game needs only Node and its locked npm dependencies. Optional documentation tasks use local command-line tools. Use a clean working tree before regenerating anything tracked.

| Task | Command | Needs |
| --- | --- | --- |
| Validate links, textures, photos and media headers | `npm run check:assets` | Node 24 |
| Generate both lossless 2800 px maps | `npm run maps` | Chrome or Playwright Chromium, Poppler's pdftoppm and cwebp |
| Export the record, four backgrounds and 47 isolated effects | `npm run audio:export` | FFmpeg |
| Refresh the Opus examples | `npm run audio:previews` | FFmpeg with libopus |
| Regenerate the illustrated article and embedded captions | `npm run story` | Pandoc |
| Check local video, subtitles, audio and five viewport widths | `npm run test:story` | Chrome and Playwright Firefox |

The source of the article is [docs/story.md](docs/story.md). Its first three blocks are the title, introduction and trailer link. Keep that order when editing. The [HTML template](scripts/media/story-template.html) and [stylesheet](docs/media/story.css) also serve local files. The two player guides in [docs/guides](docs/guides) are editable Markdown. Their WebP sheets are snapshots for printing and sharing. Review the snapshots manually if the instructions change. The floor plan is generated separately from the game.

The optional [video conversion script](scripts/media/video.sh) takes a folder with your own 1080p `Location.mp4` and `Gameplay.mp4` captures. The latter must include its first subtitle track in Russian and the chapter list. Run `sh scripts/media/video.sh /path/to/captures` with FFmpeg, libsvtav1 and libopus. Follow with `npm run story`. The high-bitrate originals are excluded from this repository. Do not transcode the committed WebMs a second time.

## Send a change

- Start with a small, reproducible issue. For a broken case, give the case code, browser and version, floor, room, expected result and what happened. Leave personal notes and save data out of reports.
- Keep generated media separate from gameplay changes. Add source and licence information to [ASSETS.md](ASSETS.md) for new material. Keep runtime notices in [licenses/NOTICE.txt](licenses/NOTICE.txt).
- A small logic change needs a matching Node test. An interaction change should also cover the relevant browser path. For sound, run `npm run test:audio` and `node tests/audio.mjs firefox`. For a map change, verify return to the laptop from every hiding place.
- Run `npm run check` and describe the results and remaining gaps. For visual changes include a screenshot. The repository does not need access tokens or external services to run the game.
- Keep `node_modules/`, `dist/`, `exports/`, raw recordings, personal transcripts and local environment files out of commits. The package's `private` flag prevents accidental publication to the npm registry. The source licence is [MIT](LICENSE).
