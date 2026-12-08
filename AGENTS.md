# Руководство для ИИ-агентов

Этот файл читают Codex (`AGENTS.md`) и Claude Code (через `CLAUDE.md`). Он короткий намеренно: детали — по ссылкам.

## Проект за минуту

Браузерная аркада на TypeScript + Canvas 2D + Vite, без фреймворков и без сетевых запросов во время игры. Кампания: shoot ’em up на байках → combat-race **Sulfur Run** (Road Rash) → beat ’em up **Furnace District** → финальный shoot ’em up → эпилог. Три героини, локальный co-op, геймпад, планшет.

| Что | Где |
| --- | --- |
| Запуск, управление, debug-URL | [README.md](README.md) |
| Открытые и исправленные дефекты, передача работы | [DEFECTS.md](DEFECTS.md) |
| Бэклог фич автора | [FEATURES.md](FEATURES.md) |
| Архитектура и модули | [docs/architecture.md](docs/architecture.md), [docs/modules.md](docs/modules.md) |
| Канон: мир, героини, враги, сюжет | [docs/narrative.md](docs/narrative.md), [docs/heroines.md](docs/heroines.md), [docs/enemies-and-bosses.md](docs/enemies-and-bosses.md), [docs/story.md](docs/story.md) |
| Промпты и происхождение ассетов | [ASSET_PROMPTS.md](ASSET_PROMPTS.md) |
| Долгий автономный цикл с critic-агентами | [docs/agents/gauntlet-loop.md](docs/agents/gauntlet-loop.md) |

Тексты из `docs/heroines.md`, `docs/enemies-and-bosses.md`, `docs/narrative.md`, `docs/story.md` **встраиваются в игру** (меню EXTRAS и досье) через `src/extras/content.ts` — правка этих файлов меняет игру; заголовки `##`/`###` являются структурой статей.

## Команды

```bash
npm install
npm run dev            # http://localhost:5173/biker_cows/
npm run build          # tsc + vite; обязателен перед браузерными тестами
npm run test:unit      # секунды, без браузера: логика симуляции и контент
```

Браузерные наборы используют Microsoft Edge (`BCFV_BROWSER` — другой путь к Chromium). Часть наборов поднимает свой `vite preview`, часть ждёт уже запущенный сервер:

```bash
npx vite preview --configLoader runner --host 127.0.0.1 --port 4173 --strictPort   # отдельный терминал
export BCFV_URL=http://127.0.0.1:4173/biker_cows
```

| Набор | Сервер | Что покрывает |
| --- | --- | --- |
| `test:unit` | не нужен | регрессии из DEFECTS.md (`scripts/unit/regressions.test.ts`) |
| `test:gamepad`, `test:missions`, `test:tablet`, `test:boss-dialogue`, `test:loading`, `test:extras`, `test:road-rash` | поднимают свой; `BCFV_URL` для них **не задавайте** (часть ждёт адрес со слэшем в конце) | журнал, геймпад, планшет, реплики боссов, загрузка, EXTRAS, Sulfur Run |
| `test:smoke`, `test:brawler`, `test:brawler-combo`, `test:enemy-facing`, `test:outro`, `test:continue`, `test:campaign`, `test:debug-scenes` | запущенный preview; адрес по умолчанию `127.0.0.1:4173/biker_cows` (у combo/facing/outro — порт 4174), иначе `BCFV_URL` без слэша в конце | shoot ’em up, Furnace District, continue, кампания, debug-сцены, аутро |

Тест boss-performance (`node scripts/gauntlet-boss-performance.mjs`) не входит в npm-скрипты, нужен `BCFV_URL`.

Минимальный набор перед сдачей изменения: `npm run build`, `npm run test:unit` и браузерные наборы затронутой области. Обязательный критерий во всех наборах — ноль runtime-ошибок.

## Правила работы

1. **Сначала воспроизвести.** Дефект из DEFECTS.md сначала подтверждается зондом или тестом на текущем коде; причина записывается в таблицу.
2. **Каждое исправление — с тестом, который падает на старом коде.** Логику без DOM проверяйте в `scripts/unit/regressions.test.ts` (бандлится esbuild, приватные поля доступны через приведение типа); поведение UI — Playwright-скриптом в `scripts/gauntlet-*.mjs`.
3. **Обновить DEFECTS.md:** строка в «Исправлено» (симптом → причина → исправление с файлами → проверка) и раздел «Передача работы».
4. **Арт не подменяется кодом молча.** Если ассет неверен, а сгенерировать новый нельзя, сделайте обходное решение в коде и заведите открытый дефект на ассет (пример: D-02 → D-09).
5. **Канон важнее удобства.** Тексты в игре согласуются с `docs/`; противоречия заносятся в DEFECTS.md, а не решаются молча (пример: D-11 — сторона киберруки Bruna).
6. Временные артефакты, скриншоты и сырые ассеты — только в `.gauntlet/` (игнорируется Git).

## Карта кода

- `src/game.ts` — `VenusGame`: режимы, переходы кампании, shoot ’em up, отрисовка меню/интро/HUD. Крупный файл; новую логику выносите в модули.
- `src/roadRash/RoadRashStage.ts` — Sulfur Run. Мир в координатах `distance`/`lane`; во время боя с Road King логическая дистанция зажата `applyArenaGate()`, визуальная (`visualDistance`) продолжает расти. Осевая разметка стёрта с панорамы (`roadPlate()`) и рисуется кодом.
- `src/brawler/BeatEmUpStage.ts` + `enemyMotion.ts`/`motion.ts` — Furnace District; позы врагов — чистые функции от состояния.
- `src/extras/` — EXTRAS, журнал миссий (`MissionJournal`), тексты брифингов (`missionContent.ts`, там же правила письма).
- `src/core/` — ввод (`InputController`: клавиатура, 2 геймпада как `P1Pad*`/`P2Pad*`), аудио-события, загрузка презентационных картинок, continue, реплики боссов.
- `src/core/pixelFx.ts` — пиксельные примитивы эффектов (диск, кольцо, болт с шагом 4 px). Новые снаряды и взрывы рисуйте ими, а не `fillRect`/`strokeRect` произвольного размера.
- `src/rider/actThreeAtmosphere.ts` — гроза акта 3 (чистые функции времени); `src/brawler/enemyRim.ts` — ободки врагов.
- `src/levels/` — данные кампании; `src/rider/` — данные байк-режима, панели интро/аутро.
- Debug: `window.__BCFV_DEBUG__` (снимок состояния, переходы сцен, ввод), `?scene=…`, `?art=vector`, `&story=1`.

## Подводные камни

- **Сборка в Windows:** запускайте из пути с заглавной буквой диска (`C:\…`). Из `c:\…` (Git Bash `/c/…`) Vite падает с `No matching HTML proxy module found`.
- **CRLF:** большинство исходников с CRLF. Скрипты, заменяющие текст, должны нормализовать переводы строк.
- **Ввод журнала** игнорируется 250 мс после смены экрана — защита от «сквозного» подтверждения; в тестах ждите ≥ 300 мс.
- **Реплики боссов** замораживают бой до пропуска (Enter / A); тесты боссов должны их закрывать.
- **Imagegen** (Codex CLI, `codex exec -i <ref> …`) ограничен квотой; при исчерпании — обходное решение и дефект на ассет. Ожидание квоты: [scripts/README-quota.md](scripts/README-quota.md).
- **Bruna:** киберрука — анатомически **правая**. Смотрит вправо — рука к камере; смотрит влево — на дальней стороне. Спрайты Bruna не зеркалить; в старых промптах ASSET_PROMPTS.md ошибочно написано `LEFT`.
- Ячейка 3 каждой строки `venus-gang-sheet.png` — кадр контакта по направлению строки. Реакции на попадание и смерть используют стойку с трансформациями.
