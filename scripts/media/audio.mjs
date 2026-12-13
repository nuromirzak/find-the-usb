// Node 24 runs these TypeScript modules directly. No browser, microphone or server.
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { record } from '../../src/audio/music/after-five.ts'
import { foley } from '../../src/audio/effects/foley.ts'
import { roomTone } from '../../src/audio/ambience.ts'

// Only the sample storage API is needed. The game's filters, spatial audio
// and volume controls stay in Web Audio and are tested by tests/audio.mjs.
const memory = {
  createBuffer(count, length, sampleRate) {
    const channels = Array.from({ length: count }, () => new Float32Array(length))
    return {
      channels,
      length,
      sampleRate,
      numberOfChannels: count,
      getChannelData: (index) => channels[index],
      copyToChannel: (samples, index) => channels[index].set(samples),
    }
  },
}

function song() {
  const bars = record(memory)
  let step = bars.next()
  while (!step.done) step = bars.next()
  return step.value
}

function write(path, { channels, length, sampleRate }) {
  mkdirSync(dirname(path), { recursive: true })
  const pcm = Buffer.alloc(length * channels.length * 4)
  let cursor = 0
  for (let frame = 0; frame < length; frame++) {
    for (const channel of channels) {
      const value = channel[frame]
      if (!Number.isFinite(value)) throw new Error('Invalid sample in ' + path)
      cursor = pcm.writeFloatLE(value, cursor)
    }
  }
  const format = path.endsWith('.wav')
    ? ['-c:a', 'pcm_f32le']
    : ['-c:a', 'libopus', '-ar', '48000', '-b:a', '48k', '-vbr', 'on', '-fflags', '+bitexact']
  execFileSync(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'f32le',
      '-ar',
      String(sampleRate),
      '-ac',
      String(channels.length),
      '-i',
      'pipe:0',
      '-map_metadata',
      '-1',
      ...format,
      path,
    ],
    { input: pcm },
  )
  console.log(path)
}

const beds = ['air', 'rain', 'bustle', 'motor']
const effects = [
  'key',
  'typing',
  'steam',
  'kettle',
  'print',
  'traffic',
  'stone',
  'carpet',
  'wood',
  'tile',
  'metal',
  'landing',
  'paperHit',
  'ballHit',
  'mugHit',
  'coneHit',
  'cubeHit',
  'parcelHit',
  'splash',
  'projector',
  'paddle',
  'ping',
  'lamp',
  'readTag',
  'pool',
  'pocket',
  'chalk',
  'door',
  'switch',
  'take',
  'paper',
  'page',
  'zip',
  'cup',
  'shutter',
  'eject',
  'tinLid',
  'cardboard',
  'drawer',
  'cloth',
  'button',
  'coffee',
  'chair',
  'beep',
  'pickup',
  'plug',
  'success',
]

function preview() {
  const names = [
    'door',
    'tile',
    'carpet',
    'typing',
    'drawer',
    'paper',
    'zip',
    'shutter',
    'pickup',
    'plug',
    'success',
  ]
  const parts = names.map((name) => foley(memory, name, 0))
  const rate = parts[0].sampleRate
  const gap = Math.round(rate * 0.28)
  const length = parts.reduce((n, part) => n + part.length + gap, 0)
  const result = memory.createBuffer(1, length, rate)
  let offset = 0
  for (const part of parts) {
    result.channels[0].set(part.channels[0], offset)
    offset += part.length + gap
  }
  return result
}

if (process.argv.includes('--web')) {
  const clip = (name, buffer) => write(join('docs/media/audio', name + '.ogg'), buffer)
  clip('after-five', song())
  for (const name of beds) clip(name, roomTone(memory, name))
  for (const name of effects) clip('effects/' + name, foley(memory, name, 0))
} else if (process.argv.includes('--stems')) {
  const wav = (folder, name, buffer) => write(join('exports/audio', folder, name + '.wav'), buffer)
  wav('music', 'after-five', song())
  for (const name of beds) wav('ambience', name, roomTone(memory, name))
  for (const name of effects) wav('effects', name, foley(memory, name, 0))
} else {
  write('docs/media/audio/after-five.ogg', song())
  write('docs/media/audio/rain.ogg', roomTone(memory, 'rain'))
  write('docs/media/audio/effects.ogg', preview())
}
