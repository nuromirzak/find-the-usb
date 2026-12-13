# Find the USB Before the Demo

**[▶ Играть в браузере](https://nuromirzak.github.io/find-the-usb/)**　·　[Смотреть трейлер · 1:15](https://nuromirzak.github.io/find-the-usb/docs/story.html#trailer)　·　[Тур 360°](https://nuromirzak.github.io/find-the-usb/docs/tour/#reception)　·　[Скачать игру · 5,6 МБ](https://github.com/nuromirzak/find-the-usb/releases/latest/download/Find-the-USB.html)　·　[English](docs/player-guide.en.md)

Вы закончили репетицию. Ноутбук остался на столе, а флешка с презентацией уехала в коробке курьера. Известно только, какой кофе заказала команда. **Какой чек вы заберёте с собой?**

[![Семь сцен из игры. Нажмите, чтобы посмотреть трейлер со звуком](docs/media/trailer.webp)](https://nuromirzak.github.io/find-the-usb/docs/story.html#trailer)

*Алматы. Два этажа коворкинга, улица с остановками и один пропавший накопитель. Нажмите на кадр, чтобы посмотреть полный трейлер со звуком.*

За ночь маленькая игра про одну переговорную выросла в одиночный 3D-детектив от первого лица. Я сделал этот MVP для себя. Его можно пройти, разобрать по коду или просто забраться на второй этаж и поставить пластинку, пока за окном идёт дождь.

| 2 этажа и улица | 31 зона в здании | 162 тайника | 6 режимов |
| --- | --- | --- | --- |
| 32 панорамы для прогулки | 27 зон участвуют в деле | 6 мест в каждой из 27 зон | От прогулки до Courier |

Играйте на компьютере с клавиатурой и мышью в Chrome или Firefox с WebGL 2. Интерфейс и улики на английском. Обратного отсчёта нет. Можно уйти и продолжить с того же места в этом браузере.

[Памятка на русском](docs/guides/start.md) · [Все 26 кадров](docs/gallery.md) · [Послушать 52 звука](https://nuromirzak.github.io/find-the-usb/docs/sounds/) · [Как мы сделали игру](https://nuromirzak.github.io/find-the-usb/docs/story.html) · [Во сколько обошлись токены](docs/cost.md)

## Попробуйте одно дело прямо здесь

На ноутбуке написано *«После 11:24 и до выезда в 11:30 найдите первый оплаченный заказ. Один овсяный латте и два эспрессо»*. На кассе четыре чека. Выберите партию под таблицей, чтобы проверить ответ.

| Время | Латте на овсяном | Эспрессо | Статус | Партия |
| --- | ---: | ---: | --- | --- |
| 11:25 | 1 | 2 | VOID | A |
| 11:26 | 1 | 1 | PAID | B |
| 11:27 | 1 | 2 | PAID | C |
| 11:29 | 1 | 2 | PAID | D |

<details>
<summary>Выбрать A</summary>

Заказ совпадает, но кассир его отменил. Ищите статус <b>PAID</b>.

</details>

<details>
<summary>Выбрать B</summary>

Оплата прошла. Пересчитайте чашки эспрессо, на этом чеке всего одна.

</details>

<details>
<summary>Выбрать C</summary>

Верно. В 11:27 зафиксирована первая подходящая оплата. С буквой C вы бы поднялись в [Print Works](https://nuromirzak.github.io/find-the-usb/docs/tour/#press) и нашли запись о печати между 11:27 и выездом курьера. В игре заказ и время меняются. [Открыть своё дело →](https://nuromirzak.github.io/find-the-usb/)

</details>

<details>
<summary>Выбрать D</summary>

Состав и время подходят. Но команда просила найти <i>первый</i> оплаченный заказ. Проверьте предыдущую строку.

</details>

## Выберите, куда зайти

Нажмите на любую фотографию в этой таблице. Откроется панорама именно этого места. Потяните мышью или пальцем, чтобы осмотреться. У тура своя карта, сохранение игры останется на месте.

| **[Reception](https://nuromirzak.github.io/find-the-usb/docs/tour/#reception)** | **[Roast Café](https://nuromirzak.github.io/find-the-usb/docs/tour/#grounds)** |
| --- | --- |
| [![Ступени, эскалаторы и стойка регистрации](docs/media/screenshots/reception.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#reception) | [![Касса, чеки и кофемашина](docs/media/screenshots/roast.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#grounds) |
| **[Van Yard](https://nuromirzak.github.io/find-the-usb/docs/tour/#motor)** | **[Canopy](https://nuromirzak.github.io/find-the-usb/docs/tour/#tropical)** |
| [![Фургон с ведомостями курьера](docs/media/screenshots/van-yard.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#motor) | [![Деревья под стеклянной крышей](docs/media/screenshots/canopy.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#tropical) |
| **[A-Studio](https://nuromirzak.github.io/find-the-usb/docs/tour/#studio)** | **[Mini Offices](https://nuromirzak.github.io/find-the-usb/docs/tour/#suites)** |
| [![Вид с верхней площадки лестницы](docs/media/screenshots/a-studio.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#studio) | [![Кабинеты за стеклянными дверями](docs/media/screenshots/mini-offices.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#suites) |
| **[Commons](https://nuromirzak.github.io/find-the-usb/docs/tour/#commons)** | **[Library](https://nuromirzak.github.io/find-the-usb/docs/tour/#library)** |
| [![Открытый зал и цветные кабинки](docs/media/screenshots/commons.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#commons) | [![Тихий зал с зелёными колоннами](docs/media/screenshots/library.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#library) |
| **[Demo Room](https://nuromirzak.github.io/find-the-usb/docs/tour/#demo)** | **[Games Room](https://nuromirzak.github.io/find-the-usb/docs/tour/#play)** |
| [![Ноутбук, с которого начинается дело](docs/media/screenshots/demo-room.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#demo) | [![Партия в настольный теннис](docs/media/screenshots/table-tennis.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#play) |

В [Vinyl Club](https://nuromirzak.github.io/find-the-usb/docs/tour/#vinyl) крутится пластинка, у [типографии](https://nuromirzak.github.io/find-the-usb/docs/tour/#press) гудит принтер. На [уличных табло](https://nuromirzak.github.io/find-the-usb/docs/tour/#street) легко ошибиться с пересадкой. Самый ранний автобус может уйти до выдачи посылки. В режиме Courier важнее всего время **прибытия**.

[![Мокрый тротуар и освещённый вход в коворкинг вечером](docs/media/screenshots/evening-rain.webp)](https://nuromirzak.github.io/find-the-usb/docs/tour/#street)

[Открыть все 26 кадров](docs/gallery.md) · [Скачать 360°-тур для офлайн-просмотра](https://github.com/nuromirzak/find-the-usb/releases/latest/download/Tour-360.html)

## Первая партия

1. Для знакомства выберите **Settings → Game → Standard**. По умолчанию включён **Courier**, самый сложный режим. **Explore** подойдёт для свободной прогулки.
2. Нажмите **Play**. В Demo Room наведите прицел на ноутбук и нажмите **E**. Запомните время, напитки и количество чашек.
3. Откройте **M**, выберите этаж 01 и отметьте Roast Café. Найдите подходящий оплаченный заказ. В **N** можно помечать строки и писать заметки.

Движение на **WASD**, обзор мышью, пауза на **Esc**. Если браузер не захватывает курсор, включите **Settings → Controls → Drag to look**. Игра хранит одну текущую партию в браузере. После перемещения файла прогресс может стать недоступен.

| Изучите заказ на ноутбуке | Загляните под предметы |
| --- | --- |
| ![Переговорная и ноутбук](docs/media/screenshots/demo-room.webp) | ![Осмотр кружки в руках](docs/media/screenshots/inspection.webp) |

<details>
<summary>Шесть режимов, ежедневное дело и коды для друзей</summary>

| Режим | Что добавляется |
| --- | --- |
| Explore | Прямая подсказка до тайника |
| Standard | Поиск по чекам, журналу печати и ведомости |
| Hard | Шестизначный замок и порядок штампов |
| Expert | Перфокарта, световой стол и переадресация |
| Master | УФ-метки и повторение фотографии курьера |
| Courier | Два уличных табло и выбор пересадки по времени прибытия |

Улики меняются от партии к партии. На двух этажах 31 зона, из них 27 участвуют в поиске. В каждой такой зоне по шесть тайников. Получается 162 возможных места для одной флешки. В **Daily & case codes** можно поделиться конкретным делом или запустить общий для всех ежедневный Master.

</details>

## Карты и подсказки

| [01 · Кафе, фургоны и выход](docs/maps/floor-01.webp) | [02 · Ноутбук, типография и офисы](docs/maps/floor-02.webp) |
| --- | --- |
| [![Карта первого этажа](docs/maps/floor-01.webp)](docs/maps/floor-01.webp) | [![Карта второго этажа](docs/maps/floor-02.webp)](docs/maps/floor-02.webp) |

[Инструкция на русском](docs/guides/start.md) · [Памятка на одном листе](docs/guides/images/start.webp)

<details>
<summary>Показать материалы со спойлерами</summary>

- [Courier. Пошаговый разбор одного дела](docs/guides/courier-spoilers.md) или две страницы WebP с [началом](docs/guides/images/courier-1.webp) и [финалом](docs/guides/images/courier-2.webp).
- [Полное прохождение Master, 4:36](https://nuromirzak.github.io/find-the-usb/docs/story.html#master) и [русские субтитры](docs/media/video/master.ru.vtt). Это отдельное дело в более ранней сборке v2. В нём нет курьерской пересадки.

</details>

## Поставьте After Five

[![Жёлтый конверт и пластинка After Five. Открыть звуковой пульт](docs/media/sounds.webp)](https://nuromirzak.github.io/find-the-usb/docs/sounds/)

Вся музыка и звуки синтезируются кодом. На [звуковом пульте](https://nuromirzak.github.io/find-the-usb/docs/sounds/) можно включить бас, электропианино и щётки в одной записи, наложить шум дождя, открыть ящик и включить проектор. В игре тот же звук меняется в зависимости от расстояния и от того, закрыта ли дверь.

[Послушать 52 записи](https://nuromirzak.github.io/find-the-usb/docs/sounds/) · [Скачать WAV одним архивом](https://github.com/nuromirzak/find-the-usb/releases/latest/download/Find-the-USB-audio.zip) · [Исходники синтезатора](src/audio)

## Как я сделал игру за ночь

В 02:26 я предложил Codex сделать игру про потерянную флешку. В первой версии была одна переговорная с шестью тайниками. За стеклом уже виднелись разноцветные кабинки. Мне захотелось открыть дверь и пойти туда.

| Первая версия, вид через стекло | Вторая версия, открытый зал |
| --- | --- |
| ![Дверь переговорной в v1](docs/media/screenshots/first-window.webp) | ![Проход между рабочими местами в v2](docs/media/screenshots/commons.webp) |

В 02:56 я расширил задачу до двух этажей и дал агенту время до шести утра. Главным изменением стало само расследование. Раньше достаточно было открыть все ящики. Теперь два одинаковых заказа кофе могут привести к разным посылкам, и игроку приходится выяснять, какая уехала после репетиции.

Я отвечал за идею, место, атмосферу, уровень сложности и сроки. Codex с помощниками реализовал игру, подготовил ассеты, снимал кадры, запускал тесты и исправлял ошибки. В исходной истории осталось 54 коммита. Открытая версия собрана отдельно, без переписки и рабочих журналов.

| Данные разработки 13 декабря 2026, время Алматы | Значение |
| --- | --- |
| От первого запроса до ответа с v2 | 02:26:41-06:00:16, 3 ч 33 мин 35 с с паузами |
| Автономная цель v2 | 3 ч 03 мин 08 с, 6 545 031 токен по счётчику цели |
| Модель в журналах Codex | `gpt-6.3-astra` |
| Reasoning effort | В контекстах выполнения `ultra`. В настройках чата к концу `max` |
| За всю ночь, основная ветка и десять дочерних | 5 603 940 входных без кеша и 1 475 028 выходных, вместе **7 078 968** |
| С повторным чтением кеша | 483 491 256 токенов, включая 476 412 288 кешированных входных |

Счётчик цели v2 относится к части той же ночи. Прибавлять его ко всей сессии нельзя. Цифры не включают последующую подготовку публичного репозитория и не определяют стоимость подписки.

### Сколько стоила бы разработка через API

**$294,40** за токены по тарифу Standard. [CC Usage](https://ccusage.com/guide/codex/) с обновляемой базой цен и [независимый расчёт](scripts/cost.mjs) по [ставкам Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra) совпали до округления, **$294.3975552**. В эту оценку входят 11 сессий разработки. Фактическое списание по подписке, генерацию изображений, отдельные инструменты и публикацию она не учитывает.

<details>
<summary>Посмотреть стоимость по категориям и влияние effort</summary>

| Категория | Объём | USD за миллион | USD |
| --- | ---: | ---: | ---: |
| Новый ввод | 5 603 940 | 8,00 | 44,8315200 |
| Ввод из кеша | 476 412 288 | 0,40 | 190,5649152 |
| Вывод | 1 475 028 | 40,00 | 59,0011200 |

Effort влияет на объём работы модели. В рамках одного тарифа цена миллиона токенов остаётся той же. На рассуждения пришлось 355 900 токенов, или около $14,24. Эта сумма уже входит в вывод.

Самый большой ввод среди 3 387 запросов составил 246 202 токена с кешем. Все запросы уложились в порог 272 000. Встроенная офлайн-база CC Usage 20.1.3 не знала цену Astra и показала ноль. После обновления цен инструмент вернул ту же сумму, что и наш скрипт.

</details>

Проверить можно на Node.js 24 без ключей API, установки зависимостей и доступа в сеть.

```sh
npm run cost
```

[Как повторить расчёт](docs/cost.md) · [Счётчики по 11 сессиям](docs/budget.json) · [История с плеером и музыкой](https://nuromirzak.github.io/find-the-usb/docs/story.html) · [Статья в Markdown](docs/story.md)

## Запуск

**[Играть онлайн](https://nuromirzak.github.io/find-the-usb/)** или [скачать один готовый HTML](https://github.com/nuromirzak/find-the-usb/releases/latest/download/Find-the-USB.html). Для запуска локальной копии достаточно открыть файл в браузере.

Для сборки нужны Node.js 24 и npm. Из корня проекта выполните две команды.

```sh
npm ci
npm run build
```

Откройте **`dist/index.html`** в настольном Chrome или Firefox с WebGL 2. Готовый файл весит около **5,6 МБ**. Его можно перенести на другой компьютер и запустить без сервера, интернета, ключей API и регистрации. Для разработки с обновлением страницы используйте `npm run dev`.

Исходный `index.html` предназначен для Vite. Для игры двойным кликом выбирайте файл из `dist`.

[![Сборка и публикация](https://github.com/nuromirzak/find-the-usb/actions/workflows/pages.yml/badge.svg)](https://github.com/nuromirzak/find-the-usb/actions/workflows/pages.yml) · [Скачать релиз](https://github.com/nuromirzak/find-the-usb/releases/latest) · [Все исходники ZIP](https://github.com/nuromirzak/find-the-usb/releases/latest/download/Find-the-USB-open-source.zip)

## Где что менять

| Путь | Содержимое |
| --- | --- |
| [src/main.ts](src/main.ts) | Сборка сцены, игровой цикл и ввод |
| [src/campus](src/campus) | Планировка, помещения, материалы, свет и погода |
| [src/game](src/game) | Генератор дел, головоломки, движение, физика и сохранения |
| [src/people](src/people) и [src/ui](src/ui) | Персонажи, маршруты, меню и блокнот |
| [src/audio](src/audio) | [Музыка](src/audio/music/after-five.ts), [окружение](src/audio/ambience.ts), [эффекты](src/audio/effects/foley.ts), [микшер](src/audio/mixer.ts) |
| [assets](assets) | Текстуры по материалам, панорама Алматы и 27 фотографий для загадок |
| [scripts](scripts) | Генераторы фотографий, карт, панорам, аудио и веб-версии статьи, расчёт стоимости |
| [docs](docs) | Руководства, проверка сборки, WebP, WebM, Opus и субтитры |
| [tests](tests) | Тесты логики, маршрутов, физики и браузерных сценариев |

В игре используются TypeScript, Three.js, cannon-es, Web Audio и Vite. Команда `npm run check` проверяет ассеты, запускает тесты и собирает HTML. Для музыки и шумов можно выполнить `npm run audio:export` с установленным FFmpeg. Получится 52 файла WAV в `exports/audio/`. После успешных проверок GitHub Actions публикует игру, статью, звуки и панорамы из ветки `main`.

[Руководство для разработчика](CONTRIBUTING.md) · [Источники ассетов](ASSETS.md) · [Что и как тестировалось](docs/verification.md)

## Лицензия и место действия

Код и собственные материалы проекта распространяются по [MIT](LICENSE) в пределах прав авторов. Для сторонних компонентов сохранены [лицензии и уведомления](licenses/NOTICE.txt). Текстуры Poly Haven имеют лицензию CC0. Панорама гор создана в OpenAI ImageGen. Во время игры генеративные сервисы не используются.

Это неофициальная интерпретация SmArt.Point в Алматы. Точных планов обоих этажей у нас не было. [В заметках о локации](docs/location.md) собраны фотографии, историческая схема и отличия игровой планировки. Проект не заявляет о поддержке со стороны площадки или правах на её товарные знаки.
