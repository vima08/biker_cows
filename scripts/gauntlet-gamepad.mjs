// D-03 regression: the mission journal must obey a gamepad in either slot,
// even when DOM focus has left the dialog. Requires `npm run build` first.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:4190/biker_cows/';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '4190', '--strictPort'], { windowsHide: true, stdio: 'ignore' });
let browser;
try {
  for (let i = 0; i < 80; i++) { try { if ((await fetch(base)).ok) break; } catch {} await new Promise(r => setTimeout(r, 100)); }
  browser = await chromium.launch({ executablePath: process.env.BCFV_BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--mute-audio'] });
  // Standard-mapping button indices.
  const A = 0, B = 1, START = 9, DOWN = 13;
  for (const slot of [0, 1]) {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(slot => {
      window.__pad = { buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], connected: true, index: slot, id: 'mock', mapping: 'standard', timestamp: 0 };
      navigator.getGamepads = () => slot === 0 ? [window.__pad, null] : [null, window.__pad];
      window.__press = async index => {
        window.__pad.buttons[index].pressed = true; await new Promise(r => setTimeout(r, 120));
        window.__pad.buttons[index].pressed = false; await new Promise(r => setTimeout(r, 120));
      };
    }, slot);
    const press = index => page.evaluate(index => window.__press(index), index);
    const view = () => page.evaluate(() => window.venusGame.snapshot().journal);
    const blur = () => page.evaluate(() => document.activeElement?.blur());

    await page.goto(`${base}?scene=game&story=1&art=vector`);
    await page.waitForFunction(() => window.venusGame?.snapshot().journal?.open);
    await page.waitForTimeout(350);
    await blur();
    await press(DOWN);
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'О героине', `slot ${slot}: D-pad moves between actions`);
    await press(A);
    await page.waitForFunction(() => window.venusGame.snapshot().journal.view === 'dossier');
    // Every journal view ignores input for 250 ms so a held confirm cannot fall through.
    await page.waitForTimeout(300);
    await press(B);
    await page.waitForFunction(() => window.venusGame.snapshot().journal.view === 'briefing');
    await page.waitForTimeout(300);
    await blur();
    await press(A); // focus lost: A falls back to the primary action
    await page.waitForFunction(() => !window.venusGame.snapshot().journal.open);
    assert.equal((await view()).open, false);

    await page.goto(`${base}?scene=game&story=1&art=vector`);
    await page.waitForFunction(() => window.venusGame?.snapshot().journal?.open);
    await page.waitForTimeout(350);
    await blur();
    await press(START);
    await page.waitForFunction(() => !window.venusGame.snapshot().journal.open);
    assert.deepEqual(errors, []);
    console.log(`gamepad slot ${slot}: D-pad, A, B, Start and focus loss passed`);
    await page.close();
  }
} finally { await browser?.close(); server.kill(); }
