/**
 * Act 3 reuses the Act 1 highway art. Without its own look the finale read as
 * a replay of the opening (C05). This module regrades the same panorama into a
 * storm-lit night assault: crimson-violet sky, a burning horizon, lightning
 * and wind-driven embers. Everything is a pure function of time, so it needs
 * no state and is safe to draw into the cached boss background.
 */
const W = 960, H = 540;
const SKY_BOTTOM = 262;
const STORM_PERIOD = 5.6;

/** 0..1 brightness of the lightning flash at `time` (double flicker, then dark). */
export function actThreeLightning(time: number): number {
  const cycle = Math.floor(time / STORM_PERIOD);
  // Deterministic per-cycle jitter keeps the strikes from feeling metronomic.
  const jitter = ((cycle * 7919) % 13) / 13 * 2.2;
  const t = time - cycle * STORM_PERIOD - 1.4 - jitter;
  if (t < 0 || t > .42) return 0;
  if (t < .07) return 1;
  if (t < .13) return .15;
  if (t < .2) return .75;
  return Math.max(0, .5 * (1 - (t - .2) / .22));
}

function lightningBoltX(time: number): number {
  const cycle = Math.floor(time / STORM_PERIOD);
  return 120 + ((cycle * 2654435761) >>> 0) % 720;
}

/** Sky/road regrade plus lightning. Draw right after the environment plate. */
export function drawActThreeSky(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  const grade = ctx.createLinearGradient(0, 0, 0, H);
  grade.addColorStop(0, '#6846ad');
  grade.addColorStop(.3, '#a03a63');
  grade.addColorStop(SKY_BOTTOM / H, '#ff9a6e');
  grade.addColorStop(.56, '#9f93c9');
  grade.addColorStop(1, '#8f86bd');
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = grade; ctx.fillRect(0, 0, W, H);
  // The Dreadnought's fires light the horizon from below.
  const glow = ctx.createLinearGradient(0, SKY_BOTTOM - 120, 0, SKY_BOTTOM);
  glow.addColorStop(0, '#ff3d2e00'); glow.addColorStop(1, '#ff5a2e5c');
  ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = glow; ctx.fillRect(0, SKY_BOTTOM - 120, W, 120);
  const flash = actThreeLightning(time);
  if (flash > 0) {
    ctx.globalAlpha = flash * .5; ctx.fillStyle = '#cdb8ff'; ctx.fillRect(0, 0, W, SKY_BOTTOM);
    ctx.globalAlpha = flash * .16; ctx.fillRect(0, SKY_BOTTOM, W, H - SKY_BOTTOM);
    if (flash > .4) {
      // Stepped pixel bolt: 4px columns walking down the sky.
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, flash * 1.2);
      let x = lightningBoltX(time);
      const seed = Math.floor(time / STORM_PERIOD);
      for (let y = 0, step = 0; y < SKY_BOTTOM - 26; y += 12, step++) {
        const kink = (((seed * 31 + step * 17) % 5) - 2) * 4;
        ctx.fillStyle = '#7b54e8'; ctx.fillRect(x - 2, y, 8, 12);
        ctx.fillStyle = '#f4ecff'; ctx.fillRect(x, y, 4, 12);
        if (kink) { ctx.fillStyle = '#f4ecff'; ctx.fillRect(Math.min(x, x + kink), y + 8, Math.abs(kink) + 4, 4); }
        x += kink;
      }
    }
  }
  ctx.restore();
}

/** Wind-driven embers in front of the action. */
export function drawActThreeEmbers(ctx: CanvasRenderingContext2D, time: number): void {
  ctx.save();
  for (let index = 0; index < 30; index++) {
    const speed = 150 + (index * 53) % 170;
    const fall = 26 + (index * 29) % 48;
    const x = W + 40 - ((time * speed + index * 137) % (W + 80));
    const y = ((index * 97 + time * fall) % (H + 40)) - 20 + Math.sin(time * 2.1 + index) * 6;
    const size = index % 5 === 0 ? 4 : 2;
    ctx.globalAlpha = .35 + ((index * 13) % 10) / 20;
    ctx.fillStyle = index % 3 === 0 ? '#ffe08a' : index % 3 === 1 ? '#ff8a3c' : '#ff4f5e';
    ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, size, size);
    if (size === 4) { ctx.globalAlpha *= .4; ctx.fillRect(Math.round(x / 2) * 2 + 4, Math.round(y / 2) * 2, 6, 2); }
  }
  ctx.restore();
}
