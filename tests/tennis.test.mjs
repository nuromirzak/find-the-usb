import assert from 'node:assert/strict'
import test from 'node:test'
import { TableTennis, court, winAt } from '../src/game/table-tennis.ts'

function advance(game, seconds, fps = 60) {
  for (let i = 0; i < Math.round(fps * seconds); i++) game.tick(1 / fps)
}
function playPoint(game, control = () => {}) {
  assert.equal(game.press(), true)
  for (let frame = 0; frame < 3600 && game.moving; frame++) {
    control(game)
    game.tick(1 / 60)
  }
  assert.ok(!game.moving, 'The rally ended')
}

test('A feed bounces on each side, clears the net and meets the racket after one bounce', () => {
  const hits = []
  const game = new TableTennis((name, b, volume) => hits.push({ name, z: b.z, volume }))
  assert.ok(game.press())
  assert.ok(!game.press())
  let crossed = false
  for (let i = 0; i < 260; i++) {
    game.tick(1 / 240)
    if (Math.abs(game.ball.z) < court.radius) {
      crossed = true
      assert.ok(game.ball.y > court.net + court.radius)
    }
  }
  assert.ok(crossed)
  assert.equal(game.rally, 1)
  assert.deepEqual(
    hits.map((h) => h.name),
    ['paddle', 'ping', 'ping', 'paddle'],
  )
  assert.ok(hits[1].z < 0 && hits[2].z > 0)
  assert.ok(hits.every((h) => h.volume > 0 && h.volume <= 1))
})

test('Timing, collision results and score are independent of frame rate', () => {
  const reference = new TableTennis()
  reference.press()
  advance(reference, 2, 240)
  for (const rate of [10, 24, 30, 60, 144]) {
    const game = new TableTennis()
    game.press()
    advance(game, 2, rate)
    assert.deepEqual(game.ball, reference.ball)
    assert.deepEqual(game.trainer, reference.trainer)
    assert.equal(game.rally, reference.rally)
    assert.deepEqual(game.score, reference.score)
  }
})

test('Movement stays bounded, a miss awards exactly one point, and replay resets the score', () => {
  const game = new TableTennis()
  game.move(Infinity)
  game.tick(NaN)
  game.steer(-1)
  game.tick(0.25)
  assert.ok(game.you.x < -0.3)
  game.steer(0)
  game.move(100)
  advance(game, 1)
  assert.ok(game.you.x < 0.8 && game.you.x > 0.7)
  for (let i = 0; i < winAt; i++) {
    playPoint(game)
    assert.deepEqual(game.score, { you: 0, trainer: i + 1 })
    advance(game, 2)
    assert.equal(game.score.trainer, i + 1)
  }
  assert.equal(game.phase, 'over')
  assert.equal(game.lastPoint, 'trainer')
  assert.ok(game.press())
  assert.deepEqual(game.score, { you: 0, trainer: 0 })
  game.reset()
  assert.equal(game.phase, 'ready')
  assert.equal(game.moving, false)
  assert.deepEqual(game.ball, new TableTennis().ball)
})

test('A drive can only be armed once on the incoming half and beats the rail with accurate placement', () => {
  const game = new TableTennis()
  let drives = 0
  function returnBall(sim) {
    if (sim.phase !== 'rally' || sim.receiver !== 'you') return
    const { x, z, vx, vz } = sim.ball
    sim.move(x + ((court.end - z) * vx) / vz)
    if (z >= 0 && !sim.drive) {
      assert.ok(sim.press())
      drives++
    }
    assert.ok(!sim.press())
  }
  for (let i = 0; i < winAt; i++) playPoint(game, returnBall)
  assert.equal(game.phase, 'over')
  assert.ok(drives >= winAt)
  assert.ok(game.best >= 3)
  assert.deepEqual(game.score, { you: winAt, trainer: 0 })
})

test('The net, a ball going long and a double bounce award the correct side', () => {
  for (const reason of ['net', 'long', 'twice']) {
    const game = new TableTennis()
    game.press()
    advance(game, 0.5)
    assert.equal(game.receiver, 'you')
    if (reason === 'net') Object.assign(game.ball, { y: 0.1, z: -0.023, vy: 0 })
    if (reason === 'long') Object.assign(game.ball, { z: court.halfLength, y: 0.31, vz: 4 })
    if (reason === 'twice') Object.assign(game.ball, { z: 0.5, y: 0.022, vy: -1, vz: 0.56 })
    advance(game, 1)
    assert.equal(game.lastPoint, reason === 'twice' ? 'trainer' : 'you')
    assert.equal(game.number, 1)
  }
})
