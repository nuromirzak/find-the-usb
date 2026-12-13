const byId = (id) => document.getElementById(id)
const layers = { rain: 'Дождь', bustle: 'Голоса в зале', air: 'Вентиляция', motor: 'Эскалатор' }
const banks = {
  '01   Под ногами': {
    carpet: 'Ковёр',
    wood: 'Дерево',
    stone: 'Камень',
    tile: 'Плитка',
    metal: 'Металл',
    landing: 'Приземление',
  },
  '02   В переговорной': {
    key: 'Клавиша',
    typing: 'Набор текста',
    print: 'Принтер',
    projector: 'Проектор',
    lamp: 'Лампа',
    door: 'Дверь',
    switch: 'Выключатель',
    chair: 'Стул',
    button: 'Кнопка',
    beep: 'Сигнал',
  },
  '03   На перерыве': {
    steam: 'Пар',
    kettle: 'Чайник',
    coffee: 'Кофе',
    cup: 'Чашка',
    splash: 'Брызги',
    traffic: 'Улица',
    paddle: 'Ракетка',
    ping: 'Пинг-понг',
    chalk: 'Мел для кия',
    pool: 'Бильярд',
    pocket: 'В лузу',
  },
  '04   При падении': {
    paperHit: 'Бумага',
    ballHit: 'Мяч',
    mugHit: 'Кружка',
    coneHit: 'Конус',
    cubeHit: 'Кубик',
    parcelHit: 'Посылка',
  },
  '05   По следам курьера': {
    drawer: 'Ящик',
    paper: 'Листок',
    page: 'Страница',
    zip: 'Молния',
    cloth: 'Ткань',
    tinLid: 'Крышка',
    cardboard: 'Картон',
    take: 'Взять',
    readTag: 'Метка',
    shutter: 'Затвор',
    pickup: 'Находка',
    eject: 'Извлечь',
    plug: 'Подключить',
    success: 'Доставка',
  },
}
const clips = []
const master = byId('volume')
function update() {
  const playing = clips.filter(({ audio }) => !audio.paused)
  byId('now').textContent = playing.map((c) => c.title).join(' · ') || 'Тишина'
  for (const { audio, button } of clips) {
    if (audio.loop) button.setAttribute('aria-pressed', String(!audio.paused))
    button.classList.toggle('active', !audio.paused)
  }
  const music = !clips[0].audio.paused
  document.querySelector('.record').classList.toggle('spin', music)
  byId('play').textContent = music ? 'Пауза' : 'Включить пластинку'
}
function setVolume() {
  for (const { audio, gain } of clips) audio.volume = (Number(master.value) * gain) / 100
}
function wire(button, name, title, loop, gain) {
  const audio = new Audio()
  audio.preload = 'none'
  audio.loop = loop
  audio.src = '../media/audio/' + name + '.ogg'
  clips.push({ audio, button, title, gain })
  for (const event of ['play', 'ended', 'pause']) audio.addEventListener(event, update)
  button.dataset.sound = name
  button.addEventListener('click', async () => {
    if (loop && !audio.paused) return audio.pause()
    if (!loop) {
      for (const clip of clips) if (!clip.audio.loop && clip.audio !== audio) clip.audio.pause()
      audio.currentTime = 0
    }
    try {
      await audio.play()
    } catch (error) {
      if (error.name === 'AbortError') return
      update()
      byId('now').textContent = 'Не удалось воспроизвести «' + title + '». Попробуйте WAV.'
    }
  })
}
function pads(container, sounds, loop) {
  for (const [file, title] of Object.entries(sounds)) {
    const button = document.createElement('button')
    button.textContent = title
    button.type = 'button'
    container.append(button)
    wire(button, loop ? file : 'effects/' + file, title, loop, loop ? 0.48 : 0.88)
  }
}
wire(byId('play'), 'after-five', 'After Five', true, 0.75)
pads(byId('loops'), layers, true)
for (const [name, sounds] of Object.entries(banks)) {
  const heading = document.createElement('h3')
  heading.textContent = name
  const group = document.createElement('div')
  group.className = 'pads'
  byId('bank').append(heading, group)
  pads(group, sounds, false)
}
function stop() {
  for (const { audio } of clips) {
    audio.pause()
    if (audio.readyState) audio.currentTime = 0
  }
  update()
}
byId('stop').addEventListener('click', stop)
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') stop()
})
master.addEventListener('input', setVolume)
setVolume()
update()
