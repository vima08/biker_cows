# Biker Cows from Venus: Neon Stampede

Архитектура, описание модулей и инструкция по добавлению уровней находятся в [docs/](docs/README.md).

Локальная браузерная игра из связанных аркадных секций: motorcycle shoot ’em up → combat-race **Sulfur Run / Road Rash** → beat ’em up **Furnace District** → финальный motorcycle shoot ’em up. Доступны три антропоморфные коровы-байкеры и локальный кооператив в shoot ’em up и beat ’em up. В Sulfur Run управляет P1; выбранная героиня P2 возвращается в Furnace District. После установки зависимостей игра использует локальные ресурсы и не обращается к внешним API. Открытые и исправленные дефекты — в [DEFECTS.md](DEFECTS.md); правила для ИИ-агентов — в [AGENTS.md](AGENTS.md).

## Запуск

Нужен Node.js 20 или новее.

```bash
npm install
npm run dev
```

Vite покажет локальный адрес, обычно `http://localhost:5173`.

Production-сборка:

```bash
npm run build
npm run preview
```

## Управление

В одиночной игре: `WASD` или стрелки — движение; на байке `Z` стреляет, а в Furnace District собирает серию ударов. `X` — прыжок, `C` — спецприём, `P`/`Esc` — пауза. Поддерживаются совместимые клавиши `J/K/L`, `Space`, `Shift`, `Ctrl` и Gamepad API. В Sulfur Run `W/S` отвечают за газ/тормоз, `A/D` за руление, `Z` за боковой удар; в co-op эта секция управляется только P1.

На выборе персонажей `Tab` включает локальный режим на двоих.

| Игрок | Выбор | Движение | Огонь | Прыжок | Спецприём |
| --- | --- | --- | --- | --- | --- |
| P1 | `A/D`, готовность `Z` | `WASD` | `Z` | `X` | `C` |
| P2 | стрелки, готовность `Numpad1` или `/` | стрелки | `Numpad1` или `/` | `Numpad2` | `Numpad3` |

Первый и второй геймпады управляют P1 и P2: левый стик/D-pad, A — огонь/готовность, B — прыжок, X — спецприём, Start — пауза; в брифингах и журнале A выбирает кнопку, ▲▼ переключает кнопки, Start начинает миссию, B возвращает назад. Friendly fire отключён; поражение наступает только после потери обеих героинь.

## Героини

В стартовом меню доступен **EXTRAS**: биографии героинь, боссов и рядовых противников с изображениями, карта мира с масштабированием, история Венеры и сюжет кампании. Управление: мышь или `←/→` для разделов, `↑/↓` для статей, `PgUp/PgDn` для прокрутки, `Esc` для возврата. На геймпаде D-pad выбирает разделы и статьи, X прокручивает текст вниз, B возвращает в меню. Тексты берутся из сюжетной документации при сборке.

- **Cassia** — сбалансированная капитан: точный blaster и Sunburst Focus.
- **Bruna** — тяжёлая кибермеханик: максимум здоровья и брони, spread-shot и Gravity Stomp. Её правая сегментированная киберрука (канон: [docs/heroines.md](docs/heroines.md)) согласована во всех ride, brawler, Road Rash, select-ассетах и иллюстрациях интро/аутро.
- **Nova** — самая быстрая и хрупкая: скоростной laser и Venus Rush.

Оружие улучшается до четвёртого уровня. Выпадают здоровье, броня, оружие, rapid fire и очковые бонусы; combo-множитель поощряет непрерывные попадания. Рекорды сохраняются локально.

## Что входит

- заставка с оригинальной Venus-панорамой, главное меню и таблица рекордов;
- три крупных select-портрета и три полных 8-frame gameplay atlas;
- отдельные 4-frame sustained-fire и 3-frame release-циклы каждой героини;
- расширенный вертикальный диапазон дороги: героини используют полосу от дальнего ограждения до нижнего foreground;
- дым выхлопа привязан к видимым выходам труб каждого байка во всех ride, fire, release и jump-позах;
- многослойный параллакс Venus, художественный базальтовый shoulder и корректно перекрывающие колёса foreground-камни;
- наземные и воздушные враги, Magma Mauler Mk.IV и Sulfur Dreadnought;
- несколько видов оружия, улучшения, pickups, combo, спецприёмы;
- полностью отдельный Stage 2 — **Furnace District**: belt-scrolling арены, 8-направленное движение, трёхударные серии, воздушные атаки, area-special, три класса уличных врагов, pickups и The Forge Overseer;
- промежуточная секция кампании **Sulfur Run**: псевдо-3D combat-race на authored open-road background, отдельный atlas трафика и roadside-объектов, газ/тормоз, руление, боковые удары, масло, соперники, Road King и собственный continue-checkpoint; также доступны отдельные test scenes;
- отдельные 8-frame пешие atlas’ы Cassia/Bruna/Nova, 12-frame Venus gang, 6-frame boss и два авторских слоя индустриального окружения;
- локальный кооператив без friendly fire;
- пауза, победа, поражение и рестарт;
- процедурный Web Audio рок-саундтрек и игровые SFX;
- screen shake, искры, дым, пыль, обломки, следы шин и staged explosions.

## Автоматическая проверка

```bash
npm run build
npm run test:unit        # секунды, без браузера
npm run test:gamepad     # журнал миссий с геймпада
npm run test:road-rash   # Sulfur Run целиком, включая Road King
```

Полная матрица наборов, какие из них поднимают свой сервер и какие ждут `vite preview` на `127.0.0.1:4173/biker_cows`, — в [AGENTS.md](AGENTS.md#команды). Браузерные тесты используют Microsoft Edge; переменные: `BCFV_BROWSER`, `BCFV_URL`, `BCFV_CAPTURE_DIR`. Обязательный критерий — ноль runtime-ошибок.

Обнаруженные и исправленные дефекты ведутся в [DEFECTS.md](DEFECTS.md).

Полезные сцены:

- `?scene=select`
- `?scene=game&time=105&hero=nova`
- `?scene=miniboss&hero=cassia`
- `?scene=boss&hero=bruna`
- `?scene=aerial&hero=cassia`
- `?scene=sustain&hero=bruna`
- `?scene=enemy-roster`
- `?scene=coop-select`
- `?scene=coop-boss`
- `?scene=brawler&hero=cassia`
- `?scene=brawler-boss&hero=bruna`
- `?scene=brawler-coop`
- `?scene=brawler-coop-boss`
- `?scene=brawler-walk&hero=cassia`
- `?scene=brawler-jump&hero=bruna`
- `?scene=brawler-air-attack&hero=nova`
- `?scene=road-rash&hero=cassia`
- `?scene=road-rash&hero=bruna`
- `?scene=road-rash&hero=nova`
- `?scene=road-rash-combat&hero=cassia`
- `?scene=road-rash-boss&hero=cassia`
- `?scene=stage-transition&hero=bruna`

`hero=cassia|bruna|nova` выбирает героиню в поддерживающих её debug-сценах. Brawler-сцены `brawler-walk`, `brawler-jump` и `brawler-air-attack` фиксируют соответственно ходьбу, прыжок и воздушную атаку для визуальной/анимационной проверки. Road Rash-сцены открывают обычное движение, гарантированный ближний бой и сразу битву с Road King; каждая героиня имеет собственный задний силуэт и байк. Прямые debug URL заканчиваются самостоятельной победой; в основной кампании победа над Road King ведёт в Furnace District. `npm run test:road-rash` проверяет отдельную сцену, реальный входящий удар Кинга, восемь ответных ударов, закрытый до победы финиш, разные heroine-render signatures и continue. `npm run test:campaign` проверяет весь маршрут, включая Sulfur Run. `npm run test:debug-scenes` снимает brawler-сцены для каждой героини и проверяет `?art=vector` и runtime-переключатель арта.

### Runtime vector mode

Добавьте `?art=vector` к любому URL сцены, чтобы запустить процедурный/vector fallback вместо production-атласов, например:

```text
http://localhost:5173/?scene=brawler-walk&hero=cassia&art=vector
http://localhost:5173/?scene=road-rash-boss&hero=nova&art=vector
```

Без перезагрузки режим переключается через debug API в консоли браузера:

```js
window.__BCFV_DEBUG__.setArtEnabled(false); // vector fallback
window.__BCFV_DEBUG__.setArtEnabled(true);  // production authored art
```

Текущее состояние доступно в `window.__BCFV_DEBUG__.snapshot()` как `artEnabled` и `renderMode`.

## Арт-пайплайн

Production PNG лежат в `public/assets/`. Исходные chroma-листы Wave 17 находятся в `.gauntlet/iteration-17/raw/`. Нормализация в фиксированные ячейки 256×192:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/process_sprite_sheets.ps1 -SourceDirectory .gauntlet/iteration-17/raw
```

Точечные исправления Wave 18 (две разные руки Bruna, перекрытие головы Nova и Venus shoulder):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/process_iteration18_art.ps1
```

Пешие герои, банда, босс, составная 4:1 панорама и перспективный пол Stage 2:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/process_brawler_art.ps1
```

Raw-мастера Stage 2 сохранены в `.gauntlet/iteration-19/raw/`, production-ассеты — в `public/assets/brawler/`.

Точные промпты и provenance: [ASSET_PROMPTS.md](ASSET_PROMPTS.md). Прогресс реальных браузерных кадров: `/workbench/index.html`.

## Лицензирование

Это самостоятельный локальный прототип с оригинальными персонажами и ассетами. Сторонние ROM, спрайты, музыка и звуки не используются.
