/**
 * Fast DOM-free regression tests for simulation logic. Run with
 * `npm run test:unit`; the runner bundles this file with esbuild.
 * Each test names the defect it guards (see DEFECTS.md).
 */
import { readFileSync } from 'node:fs';
import { RoadRashStage, heroineAtlasFlip, selectHeroineAtlas } from '../../src/roadRash/RoadRashStage';
import { resolveEnemyMotionPose } from '../../src/brawler/enemyMotion';
import { ENEMY_RIM } from '../../src/brawler/enemyRim';
import { actThreeLightning } from '../../src/rider/actThreeAtmosphere';
import { FX_PIXEL, pixelDiscRows } from '../../src/core/pixelFx';
import { CENTRE_DASH_PERIOD, centreDashMarkers, paintedCentreLineSpan, strikeStreak } from '../../src/roadRash/RoadRashStage';
import type { BrawlerEnemy } from '../../src/brawler/types';
import { INTRO_PANELS } from '../../src/rider/catalog';
import { MISSIONS } from '../../src/extras/missionContent';

type Test = { name: string; run: () => void };
const tests: Test[] = [];
const test = (name: string, run: () => void) => tests.push({ name, run });
function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

// D-01: oil slicks froze relative to the bike during the Road King arena.
test('D-01 oil slick scrolls past the bike while the boss arena holds progress', () => {
  const stage = new RoadRashStage({ debugBoss: true, seed: 7 });
  const internals = stage as unknown as { entities: Array<Record<string, unknown>>; distance: number; courseLength: number };
  // Put the player at the arena gate so the logical distance is clamped.
  internals.distance = internals.courseLength * .9;
  internals.entities.push({
    id: 999, kind: 'oil', lane: .9, distance: internals.distance + 300, speed: 0, hp: 1, maxHp: 1, active: true,
    attackCooldown: 0, attackTimer: 0, hitFlash: 0, reactionTimer: 0, recoilSide: 0, wobble: 0, color: '#000',
  });
  const gap = () => {
    const oil = stage.snapshot().entities.find(entity => entity.id === 999);
    return oil ? oil.relativeDistance : null;
  };
  const before = gap();
  for (let frame = 0; frame < 60; frame++) stage.update(1 / 60, { accelerate: true });
  const after = gap();
  assert(before !== null && after !== null, 'oil must still exist one second later');
  assert(after < before - 60, `oil must approach the bike (gap ${before} -> ${after})`);
  for (let frame = 0; frame < 600 && gap() !== null; frame++) stage.update(1 / 60, { accelerate: true });
  assert(gap() === null, 'oil must scroll off behind the bike and be culled');
});

test('D-01 an oil slick stays on the road after a skid and triggers once per rider', () => {
  const stage = new RoadRashStage({ debugCombat: true, seed: 3 });
  const internals = stage as unknown as { entities: Array<Record<string, unknown>>; distance: number };
  internals.entities.length = 0;
  internals.entities.push({
    id: 998, kind: 'oil', lane: 0, distance: internals.distance + 8, speed: 0, hp: 1, maxHp: 1, active: true,
    attackCooldown: 0, attackTimer: 0, hitFlash: 0, reactionTimer: 0, recoilSide: 0, wobble: 0, color: '#000',
  });
  const hp = stage.snapshot().health;
  for (let frame = 0; frame < 30; frame++) stage.update(1 / 60, {});
  const snapshot = stage.snapshot();
  assert(snapshot.health === hp - 6, `one skid costs 6 hp (got ${hp} -> ${snapshot.health})`);
  assert(snapshot.collisions === 1, `exactly one skid is counted (got ${snapshot.collisions})`);
});

test('D-05 Road King can drop back to an idle player', () => {
  const stage = new RoadRashStage({ debugBoss: true, seed: 11 });
  for (let frame = 0; frame < 60 * 8; frame++) stage.update(1 / 60, {});
  const boss = stage.snapshot().boss;
  assert(boss && Math.abs(boss.relativeDistance) < 70, `boss must close in on a cruising player (gap ${boss?.relativeDistance})`);
});

// D-04: hit reactions flashed the reversed attack cel, reading as a spin.
test('D-04 enemy hit/death reactions never use the reversed attack cel', () => {
  for (const kind of ['raider', 'bruiser', 'shocker'] as const) for (const facing of [1, -1] as const) {
    const row = (kind === 'bruiser' ? 8 : kind === 'shocker' ? 16 : 0) + (facing > 0 ? 0 : 4);
    const enemy = {
      id: 1, kind, x: 0, y: 0, hp: 10, maxHp: 10, facing, moving: false, gaitDistance: 0, attackTimer: 0,
      attackDuration: 0, attackSerial: 0, attackVariant: 0, cooldown: 0, stun: 0, flash: 0, reactionTimer: .5,
      reactionDuration: .5, reactionDirection: -facing, reactionKind: 'hit', knockX: 0, phase: 0,
      phaseShifted: false, dead: false, lastHitSerial: {},
    } satisfies BrawlerEnemy;
    for (const progress of [0, .2, .5, .9]) {
      enemy.reactionTimer = enemy.reactionDuration * (1 - progress);
      const { frame } = resolveEnemyMotionPose(enemy);
      assert(frame >= row && frame <= row + 2, `${kind} facing ${facing} reaction used cel ${frame}, outside its own row ${row}-${row + 2}`);
    }
    const dying = { ...enemy, reactionTimer: 0, dead: true };
    for (const phase of [0, .1, .3, .6]) {
      const { frame } = resolveEnemyMotionPose({ ...dying, phase });
      assert(frame >= row && frame <= row + 2, `${kind} facing ${facing} death used cel ${frame}`);
    }
  }
});

test("D-10 attack contact cel belongs to the enemy's own facing row", () => {
  for (const [kind, firstRow] of [['raider', 0], ['bruiser', 8], ['shocker', 16]] as const) {
    for (const facing of [1, -1] as const) {
      const enemy = { kind, facing, attackTimer: .25, attackDuration: .5, reactionTimer: 0 } as BrawlerEnemy;
      const { frame, attackPhase } = resolveEnemyMotionPose(enemy);
      const row = firstRow + (facing > 0 ? 0 : 4);
      assert(attackPhase === 'contact' && frame >= row && frame <= row + 3,
        `${kind} facing ${facing} used contact cel ${frame} outside ${row}–${row + 3}`);
    }
  }
});

test('D-09 panel 01 is a dedicated painting', () => {
  const [rest, blast] = INTRO_PANELS;
  assert(rest.src !== blast.src, 'panels 01 and 02 must use different paintings');
  assert(readFileSync(`public${rest.src}`).length > 0, 'the opening painting must exist in public');
  assert(!blast.hardCut && !blast.camera, 'the blast must start with the full painting and a fade');
});

// D-06: briefing copy was lifted from design docs.
test('D-06 briefings are in-world text with team radio', () => {
  for (const mission of MISSIONS) {
    assert(mission.radio.length >= 2, `${mission.title}: at least two radio lines`);
    assert(!/кнопк|клавиш|нажмите/i.test(mission.briefing + mission.objective), `${mission.title}: controls belong in hint only`);
  }
});

// D-11: Bruna's cyberarm is her anatomical RIGHT arm (author, Dec 2026).
test('D-11 docs state Bruna has a right cyberarm, never a left one', () => {
  for (const file of ['docs/heroines.md', 'README.md']) {
    const text = readFileSync(file, 'utf8');
    assert(!/лев\S*\s+(сегментированн\S*\s+)?киберрук/i.test(text), `${file} must not call the cyberarm left`);
  }
  assert(/Правая рука — сегментированный стальной протез/.test(readFileSync('docs/heroines.md', 'utf8')), 'heroines.md states the right arm');
});

test('D-11 Road Rash never mirrors neutral heroine cels (keeps the cyberarm on the right)', () => {
  for (const frame of [0, 5]) assert(!heroineAtlasFlip(frame, true, -1), `neutral cel ${frame} must not be mirrored`);
  for (const frame of [1, 2, 3, 4]) assert(heroineAtlasFlip(frame, true, -1), `left strike cel ${frame} keeps its direction`);
  assert(!heroineAtlasFlip(2, true, 1) && !heroineAtlasFlip(2, false, -1), 'no mirror for right attacks or idle riding');
});

test('D-12 left attacks use the authored left atlas, never a mirror', () => {
  for (const frame of [1, 2, 3, 4]) {
    const left = selectHeroineAtlas(frame, true, -1, true);
    assert(left.atlas === 'left' && !left.flip, `left attack cel ${frame} must use the left atlas directly`);
    const loading = selectHeroineAtlas(frame, true, -1, false);
    assert(loading.atlas === 'right' && loading.flip, `left attack cel ${frame} must work while the atlas loads`);
    const right = selectHeroineAtlas(frame, true, 1, true);
    assert(right.atlas === 'right' && !right.flip, `right attack cel ${frame} must keep the right atlas`);
  }
  for (const frame of [0, 5]) {
    const neutral = selectHeroineAtlas(frame, true, -1, true);
    assert(neutral.atlas === 'right' && !neutral.flip, `neutral cel ${frame} must keep the right atlas`);
  }
  const nonAttack = selectHeroineAtlas(2, false, -1, true);
  assert(nonAttack.atlas === 'right' && !nonAttack.flip, 'non-attack poses must keep the right atlas');
});

// C01: the painted centre line never moved; dashes are now world-anchored.
test('C01 centre dashes travel toward the bike as distance grows', () => {
  const before = centreDashMarkers(1000), after = centreDashMarkers(1010);
  assert(before.length >= 6, 'dashes cover the visible road');
  const moved = after.map(marker => before.find(old => Math.abs(old - 10 - marker) < 1e-6) !== undefined);
  assert(moved.filter(Boolean).length >= after.length - 1, 'every dash is 10 units closer after 10 units of travel');
  assert(before.every((marker, index) => index === 0 || Math.abs(marker - before[index - 1] - CENTRE_DASH_PERIOD) < 1e-6), 'even spacing');
  const far = paintedCentreLineSpan(340), near = paintedCentreLineSpan(520);
  assert(near.right - near.left > (far.right - far.left) * 4, 'the retouched strip widens with perspective');
});

// C02: a hit must visibly join the weapon and the rival.
test('C02 strike streak runs from the attack side to the rival torso', () => {
  const right = strikeStreak(480, 1, 640, 430, .6), left = strikeStreak(480, -1, 320, 430, .6);
  assert(right.fromX > 480 && left.fromX < 480, 'streak starts on the attacking side');
  assert(right.toX === 640 && left.toX === 320, 'streak ends on the rival');
  assert(right.toY < 430 && right.toY > 430 - 120 * .6, 'streak ends on the torso, not the tyre or above the head');
});

// C03/C04: dark enemies need a rim to read on the dark street.
test('C03 every brawler enemy kind has a rim; the dark raider gets the strongest', () => {
  for (const kind of ['raider', 'shocker', 'bruiser', 'boss'] as const) assert(ENEMY_RIM[kind].alpha >= .5, `${kind} rim is visible`);
  assert(ENEMY_RIM.raider.alpha >= ENEMY_RIM.bruiser.alpha && ENEMY_RIM.raider.lift > 0, 'raider is outlined and lifted');
});

// C05: Act 3 has its own storm atmosphere.
test('C05 act 3 lightning is deterministic, brief and recurring', () => {
  let lit = 0, strikes = 0, previous = 0;
  for (let frame = 0; frame < 60 * 60; frame++) {
    const value = actThreeLightning(frame / 60);
    assert(value >= 0 && value <= 1, 'intensity stays in range');
    assert(value === actThreeLightning(frame / 60), 'pure function of time');
    if (value > 0) lit++;
    if (value > .9 && previous <= .9) strikes++;
    previous = value;
  }
  assert(strikes >= 6, `a minute of the finale has several strikes (got ${strikes})`);
  assert(lit / 3600 < .12, 'the sky is dark most of the time');
});

// C06: effects are built from one chunky effect pixel.
test('C06 effect discs are symmetric and snapped to the effect pixel', () => {
  for (const radius of [6, 12, 17, 30, 44]) {
    const rows = pixelDiscRows(radius);
    assert(rows.length >= 2, 'disc has rows');
    for (const row of rows) assert(row.y % FX_PIXEL === 0 && row.half % FX_PIXEL === 0 && row.half > 0, `radius ${radius}: row snapped`);
    rows.forEach((row, index) => assert(row.half === rows[rows.length - 1 - index].half, `radius ${radius}: vertically symmetric`));
    assert(rows[0].half < rows[Math.floor(rows.length / 2)].half || rows.length <= 2, 'rounded, not a square');
  }
});

let failed = 0;
for (const { name, run } of tests) {
  try { run(); console.log(`ok   ${name}`); }
  catch (error) { failed++; console.log(`FAIL ${name}\n     ${(error as Error).message}`); }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed) process.exit(1);
