/**
 * Fast DOM-free regression tests for simulation logic. Run with
 * `npm run test:unit`; the runner bundles this file with esbuild.
 * Each test names the defect it guards (see DEFECTS.md).
 */
import { readFileSync } from 'node:fs';
import { RoadRashStage, heroineAtlasFlip } from '../../src/roadRash/RoadRashStage';
import { resolveEnemyMotionPose } from '../../src/brawler/enemyMotion';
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

// D-02: heroines' beachwear changed between intro panels 01 and 02.
test('D-02 the two beach panels before the jackets share one painting', () => {
  assert(INTRO_PANELS[0].src === INTRO_PANELS[1].src, 'panels 01 and 02 must use the same source image');
  assert(INTRO_PANELS[1].hardCut && INTRO_PANELS[0].camera && INTRO_PANELS[1].camera, 'panel 02 must hard-cut into a camera pull-back');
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

let failed = 0;
for (const { name, run } of tests) {
  try { run(); console.log(`ok   ${name}`); }
  catch (error) { failed++; console.log(`FAIL ${name}\n     ${(error as Error).message}`); }
}
console.log(`\n${tests.length - failed}/${tests.length} passed`);
if (failed) process.exit(1);
