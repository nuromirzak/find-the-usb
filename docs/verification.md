# Release checks

## Open-source edition

The public source tree starts from a clean export of v2.0.0. The 52 game WebP files were moved into the asset tree. Music, ambience, effects, placement and the Web Audio graph were split into modules. The game and the article have separate entry points.

| Local check | Result |
| --- | --- |
| Node 24, strict TypeScript, Vite | Single offline HTML, 5,591,949 bytes, SHA-256 `f7874b783e842d35a6533ec1012365c4bc4dde1f72723467b80ba27a764bafe8` |
| Unit tests | 95 passed, zero skipped (91 game checks and 4 cost checks) |
| End-to-end | Six difficulties from disk and six under a subpath per browser, 24 completed cases across Chrome and Firefox, including save and restore |
| Routes and object access | 162 out-and-back walks, 27,046 m total. 162 object, lock, pickup and return interactions in each browser |
| Audio | Both browsers checked 39 cues, five surfaces, spatial changes, the record, pause and restart. The optional dry export generated a song, four background loops and 47 effects |
| Article | Both browsers offline, five viewport widths from 320 through 1440 px, both videos, chapter selection, 40 Russian captions, three audio players |
| Maps and tour | Regenerated both WebP floor maps. The new camera entry point rendered six faces at Reception |
| Media | Both WebMs decoded to the end with audio. No PDF or MP4 is required to play or read the guides |

Run `npm run check`, then the [browser checks](../CONTRIBUTING.md) and `npm run test:story`. Rendering and screenshots can vary by CPU, GPU, browser and font renderer. The public repository contains no personal chat logs or live deployment. The GitHub workflows have not run remotely. Timing is from automation on one machine. No study of human enjoyment, difficulty, completion time or purchase intent has been carried out.

## Historical baseline before the directory changes

13 December 2026 · Find the USB 2.0.0 · macOS, Apple M1 Pro · Node 24.22.1 · npm 11.19.1

### Original game build

The table below records the original game before the open-source directory changes. The earlier game code was built from a clean Git archive at `acb5960` in the development repository. A clean installation using `npm ci --offline --no-audit --no-fund`, a TypeScript check and the Vite build produced the same 5,590,918 bytes as the working copy. That original archive also included documentation, scripts for the optional tour and an additional real-time test. Fresh installations with an empty npm cache need internet access for `npm ci`. The game itself is self-contained.

| File | SHA-256 |
| --- | --- |
| Find-the-USB.html | `63077804179546a57f4630f54ba614337a221a4d913a584d3df267d8b9612ab6` |
| Tour-360.html | `aaea56676ae14e3883c25f20846ef5b7c3ba03884455cb41d657ea008db2fb3b` |

npm reported installation-script advisories. No changes to user or global npm policy were necessary. No public deployment is part of this verification.

### Original result matrix

| Test target | Chrome 159.0.8154.59 | Firefox 162.0 |
| --- | --- | --- |
| Direct file URL | All six cases completed | All six cases completed |
| Loopback host under `/find-the-usb/` | All six cases completed | All six cases completed |
| Native keyboard and mouse, real time, Explore | Passed | Passed |
| Holder interactions at all 162 approach positions | Passed | Passed |
| Audio cues and room transitions | Passed | Passed |
| Ten moving indoor visitors and five conversations | Passed | Passed |
| Independent panorama viewer | 32 views and 192 decoded images | 32 views and 192 decoded images |

The four browser runs used `RELOAD=1`. Each run covers the title, remapping keyboard and mouse controls, saving preferences, tab blur, fallback screens, case tickets, all difficulties, pause, resume, reading a document, recovering a checkpoint, moving between floors, pickup, the presentation, and the route PNG. The suites also cover loose props, billiards, table tennis, devices, cinema, album, conversations, the street loop, weather, a full daylight cycle and sitting down. An isolated local server only provides the HTML at the subpath. The smoke check flags external network requests.

### What the tests exercise

- `npm test` passed 91 tests. Independent solvers check 10,000 cases for readable document logic, another 10,000 transfers for a unique card arrangement and 10,000 timetables for a unique best connection. The generator has more possible seeds than this sample.
- The navigation grid found 320,793 reachable positions. The movement model walked to every holder and back to the laptop, covering 27,046 m in total. A separate browser pass used those approach poses to check sight lines, the animated contents, seals, pickup and the presentation. This is endpoint coverage, distinct from solving an entire case 162 times. All 27 photo poses and all 12 selected seat approaches were reachable.
- `tests/rounds.mjs` sends movement, look and action events to the production bundle. It supplies a deterministic random choice and a controlled animation clock, with no camera teleport or in-game debug endpoint. The photo step recognises which reference image is displayed and follows a precomputed route. The solver tries a wrong combination before the correct one. In Courier the route visits all four boards to test rejection of unrelated stops. Only two are needed by a player.
- `tests/realtime.mjs` uses the ordinary ticket field to start Explore code `W000-001B-005H`. Both browsers granted pointer lock. The test switched to drag mode, walked to the Fitness drawer, opened it, picked up the drive and returned to the laptop. It reads the ordinary map checkpoint between legs to correct for inertia. The clock, keyboard and mouse are live. There are no test writes to browser storage or injected timing overrides in this test.
- The audio suite checks 39 cues, five walking surfaces, left and right balance, floor and room changes, the record player, pause, resume and levels under multiple simultaneous effects. It measures generated audio buffers. It does not evaluate the sound of a particular pair of headphones.
- The tour test switches rooms through a plan, drags and zooms, checks a 390 × 844 portrait viewport and opens each of the 32 panoramas. These frames come from the game’s renderer. They can differ slightly between graphics drivers.

## Reproduce

From the repository root, use Node 24, installed Google Chrome and Playwright Firefox. The standalone and local-server runs can take several minutes.

```sh
npm ci
npx playwright install firefox
npm test
npm run build
RELOAD=1 npm run test:offline
RELOAD=1 npm run test:chrome
RELOAD=1 npm run test:firefox
npm run test:scene
node tests/props.mjs firefox
node tests/audio.mjs firefox
node tests/indoor.mjs
node tests/indoor.mjs firefox
node tests/realtime.mjs
node tests/realtime.mjs dist/index.html firefox
HALL=1 node tests/render.mjs
HALL=1 node tests/render.mjs dist/index.html firefox
```

To capture one case while investigating a failure, set `SCREENSHOTS` to an output folder and `ONLY_MODE` to a difficulty such as `courier` before running `node tests/rounds.mjs`. See [CONTRIBUTING](../CONTRIBUTING.md) for the panorama generation commands.

## Short graphics sample

The real-clock renderer check walked approximately twelve metres from reception per setting. Each row uses 3.45 seconds of animation-frame intervals at a 1280 × 720 viewport following a warm-up. Numbers are mean animation callbacks per second and the 95th-percentile interval in milliseconds. The check uses a prepared reception save, moves forward with W and toggles the lamp. Headless browser scheduling and the GPU affect these results.

| Setting | Chrome rate | Chrome p95 | Firefox rate | Firefox p95 |
| --- | ---: | ---: | ---: | ---: |
| Performance · day | 60.0 | 16.8 | 120.0 | 9.6 |
| Balanced · day | 60.0 | 16.7 | 115.3 | 10.2 |
| High · day | 60.0 | 16.8 | 104.3 | 16.7 |
| High · rain | 60.0 | 16.7 | 104.4 | 16.7 |
| High · cycle | 60.0 | 16.7 | 114.5 | 10.4 |

## Interpretation

These are automated checks on one physical Mac. Stopwatch values in automated runs reflect scripted movement. No human difficulty, accessibility or comfort study has been performed. Safari, physical mobile devices, software rendering, and low-memory devices remain unverified. Browser policies can disable storage or pointer lock. The game is built for a desktop keyboard and mouse.

## Public build

On 13 December 2026 the HTML served by [GitHub Pages](https://nuromirzak.github.io/find-the-usb/) matched the local production build byte for byte. The hosted smoke scenario passed in both Chrome and Firefox. It covers menu navigation, controls, saved settings, clock, pause, blur, restart and the WebGL error screen. The 24 full playthroughs described above were local.

The companion test opens the soundboard at three widths, decodes every clip, combines the record with rain, stops playback, changes panoramas and starts the trailer. Run it locally with `npm run test:media` or pass the URL of a deployment.

```sh
node tests/smoke.mjs https://nuromirzak.github.io/find-the-usb/ firefox
node tests/media.mjs https://nuromirzak.github.io/find-the-usb/ chrome
```

The four additional cost tests cover the published CC Usage report, missing prices, long contexts, repeated rows and invalid totals. They are independent of the game's test count.
