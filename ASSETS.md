# Art, sound and credits

The venue name identifies the inspiration for this unofficial game. No affiliation or endorsement is implied. The paper trail, shuttle service, characters, office tenants and schedules are fictional. [Location notes](docs/location.md) distinguish source material from additions to the layout. Public images informed the modelling. No photographs of the venue or its occupants are bundled.

## Asset layout

The game is assembled from TypeScript geometry, textures and procedural audio. Documentation media stays out of the game bundle. The code, dialogue, props, score and sound design were developed with Codex. AI-assisted content is prepared during development. The game does not call a generative model while playing.

| Resource | Authoring location | Runtime or preview |
| --- | --- | --- |
| Surface maps | [textures](assets/textures), grouped by material | [Palette](src/campus/palette.ts) loads color.webp in sRGB, normal.webp and roughness.webp as data |
| Environment | [Almaty panorama](assets/environment/almaty.webp) | [Skyline](src/campus/skyline.ts) and [screens](src/propArt.ts) |
| Mystery photographs | [one WebP per location ID](assets/clues/courier) | [Camera comparison](src/ui/camera.ts) |
| Music | [After Five](src/audio/music/after-five.ts), 16 bars in E flat at 82 BPM | [Listen to the full record](docs/media/audio/after-five.ogg) |
| Backgrounds | [Air, rain, bustle and escalator motor](src/audio/ambience.ts) | [Rain](docs/media/audio/rain.ogg) |
| Object sounds and footsteps | [Foley synthesis](src/audio/effects/foley.ts) | [Eleven example cues](docs/media/audio/effects.ogg) |
| Room placement and mixing | [Emitters and surfaces](src/audio/placement.ts), [audio buses](src/audio/mixer.ts), [listener](src/audio/index.ts) | The game applies distance, panning, room response, doors and floor attenuation |
| 360° tour | [32 × 6 WebP faces](docs/tour/faces), [viewer sources](scripts/tour) | [Interactive tour](docs/tour/index.html) |
| Editorial artwork | [Screenshots](docs/media/screenshots), [published maps](docs/maps), [illustrated player guides](docs/guides/images) | WebP images of the game and original layouts |
| Video | [Walkthrough and trailer](docs/media/video), AV1 video and stereo Opus in WebM | [Local player with optional spoilers](docs/story.html) and [WebVTT captions](docs/media/video/master.ru.vtt) |

The [soundboard](docs/sounds/index.html) plays all 52 renders and mixes the record with ambient loops. Use `npm run audio:web` to refresh the Ogg files. Run `npm run audio:export` to generate float WAV files grouped under `exports/audio/music`, `exports/audio/ambience` and `exports/audio/effects`. The isolated renders are dry and use variant zero for each cue. They exclude playback filters, the listener and dynamic variations. The included Ogg previews and the video soundtrack are for listening. Editing the previews does not change gameplay.

The location film and Master demonstration were captured during the development of v2. Their interface can differ from the final release. The films use original game renders, sound synthesis and a trailer arrangement of After Five. The article and soundboard include Cyrillic and Latin Caveat subsets and [their OFL](docs/media/fonts/OFL.txt).

## Original work

| Content | Source and method |
| --- | --- |
| Campus, offices, staircases, furniture, café, trailers, glass, city and traffic | [Campus models](src/campus) built from three-dimensional parts, instancing and detailed surface maps. |
| Characters | Original [figures, clothes and motion](src/people) with animated joints, eye lines, hand positions and indoor and street routes. |
| Searchable and movable objects | [Containers](src/game/containers.ts), [loose objects](src/game/loose.ts), [coffee](src/game/coffee.ts) and [rigid bodies](src/game/dynamics.ts). |
| Documents, signs, menu and screen art | HTML, SVG, CSS, procedural Canvas art and original shaders. The [cinema short](src/game/projector-film.ts) is drawn in the game. |
| Courier’s photos | [27 in-engine reference views](assets/clues/courier), rendered using [the photo script](scripts/prints.mjs) and the camera poses in the game. |
| Audio | Original [Web Audio synthesis](src/audio) using oscillators, filters, generated buffers and spatial cues. No downloaded sound pack, microphone, voice clone or recorded conversations. |
| Mountain panorama and wallpaper | [Almaty WebP](assets/environment/almaty.webp) generated for this game with OpenAI ImageGen. This is an illustration. The prompt is preserved below. |
| Printed floor guide | [Vector drawing script](scripts/guide.mjs) reads the world geometry, stop positions and key defaults. No scanned plan is reproduced. |

Project code and original art are covered by the [MIT licence](LICENSE) to the extent of the contributors’ rights. No third-party human models, character sprites or paid runtime services are required.

## Surface credits

The [local texture directory](assets/textures) contains optimised colour, normal and roughness maps derived from the following [CC0 Poly Haven assets](https://polyhaven.com/license). The material system tints and scales them for use in this building.

| Folder | Poly Haven source | Contributor |
| --- | --- | --- |
| [oak](assets/textures/oak) | [Oak wood planks](https://polyhaven.com/a/oak_wood_planks) | Dimitrios Savva |
| [walnut](assets/textures/walnut) | [Wood floor](https://polyhaven.com/a/wood_floor) | Dimitrios Savva |
| [ply](assets/textures/ply) | [Plywood](https://polyhaven.com/a/plywood) | Rob Tuytel |
| [brick](assets/textures/brick) | [Red brick 03](https://polyhaven.com/a/red_brick_03) | Rob Tuytel |
| [stone](assets/textures/stone) | [Concrete floor 02](https://polyhaven.com/a/concrete_floor_02) | Rob Tuytel |
| [leather](assets/textures/leather) | [White leather](https://polyhaven.com/a/leather_white) | Rob Tuytel |
| [tile](assets/textures/tile) | [Granite tile](https://polyhaven.com/a/granite_tile) | Charlotte Baglioni |
| [carpet](assets/textures/carpet) | [Asphalt floor](https://polyhaven.com/a/asphalt_floor), repurposed for the fine carpet grain | eye-candy.xyz |

## Runtime libraries and fonts

| Component | Terms from the distributed files |
| --- | --- |
| [Three.js](https://github.com/mrdoob/three.js) and examples | MIT |
| [cannon-es](https://github.com/pmndrs/cannon-es) | MIT |
| [postprocessing](https://github.com/pmndrs/postprocessing) | Zlib |
| [N8AO](https://github.com/N8python/n8ao) 2.1.1 | CC0 1.0 in the shipped LICENSE. The npm metadata lists ISC. |
| [Barlow Condensed ExtraBold](https://github.com/jpt/barlow), [Caveat Bold](https://github.com/googlefonts/caveat) and [DM Sans Variable](https://github.com/googlefonts/dm-fonts) via Fontsource | SIL Open Font License 1.1 |

The single-file build includes [the full notices](licenses/NOTICE.txt) under **Credits → Licenses and credits**. Check the notices when changing a bundled dependency.

## Wallpaper prompt

Built-in image generation, no reference images. The prompt below is kept for reproducibility.

> Use case: photorealistic-natural. Asset type: 16:9 wallpaper on a 3D meeting-room presentation monitor and laptop in a browser game set in Almaty. Create a beautiful full-bleed landscape photograph from a high Almaty city rooftop, long lens, Kazakhstan, late afternoon after fresh snow. The majestic snow-capped Tien Shan, peaks bathing in warm golden light on the top right, rising high up above dark lower ridges layered in atmospheric blue haze. At bottom edge a very thin strip of the city skyline with small boxy buildings, poplars and a small distant Kok Tobe TV tower with red white antenna on a hill off to the right. Cinematic, sophisticated muted blue and amber film palette, slate blue shadows. Lower left is dark and quiet so I can overlay small white text later, majestically detailed mountain ridges in the upper two thirds. Minimal sky. No foreground frame, no people, no typography, no text, no branding, no signs, no actual screen or devices. Wide 16:9.
