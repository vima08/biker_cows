/**
 * Pixel-stepped effect primitives. Projectiles and explosions were drawn as
 * smooth rectangles and stroked squares, which clashed with the sprite art
 * (C06). Everything here snaps to one chunky "effect pixel" so effects share
 * the sprites' pixel weight.
 */
export const FX_PIXEL = 4;

export interface PixelRow { y: number; half: number }

/** Rows of a stepped disc of the given radius; all values are multiples of `step`. */
export function pixelDiscRows(radius: number, step = FX_PIXEL): PixelRow[] {
  const r = Math.max(step, Math.round(radius / step) * step);
  const rows: PixelRow[] = [];
  for (let y = -r; y < r; y += step) {
    const centre = y + step / 2;
    const half = Math.max(step, Math.round(Math.sqrt(Math.max(0, r * r - centre * centre)) / step) * step);
    rows.push({ y, half });
  }
  return rows;
}

export function fillPixelDisc(ctx: CanvasRenderingContext2D, radius: number, colour: string, step = FX_PIXEL): void {
  ctx.fillStyle = colour;
  for (const row of pixelDiscRows(radius, step)) ctx.fillRect(-row.half, row.y, row.half * 2, step);
}

/** Stepped ring: the outer disc minus an inner disc `thickness` smaller. */
export function fillPixelRing(ctx: CanvasRenderingContext2D, radius: number, thickness: number, colour: string, step = FX_PIXEL): void {
  const outer = pixelDiscRows(radius, step);
  const innerRadius = Math.round(radius / step) * step - Math.max(step, Math.round(thickness / step) * step);
  const inner = innerRadius >= step ? new Map(pixelDiscRows(innerRadius, step).map(row => [row.y, row.half])) : new Map<number, number>();
  ctx.fillStyle = colour;
  for (const row of outer) {
    const hole = inner.get(row.y);
    if (hole === undefined || hole >= row.half) ctx.fillRect(-row.half, row.y, row.half * 2, step);
    else { ctx.fillRect(-row.half, row.y, row.half - hole, step); ctx.fillRect(hole, row.y, row.half - hole, step); }
  }
}

/** Tapered bolt pointing along +x, built from stepped rows (tail at -length). */
export function fillPixelBolt(ctx: CanvasRenderingContext2D, tail: number, nose: number, halfHeight: number, colour: string, step = FX_PIXEL): void {
  ctx.fillStyle = colour;
  const rows = Math.max(1, Math.round(halfHeight / step));
  for (let row = 0; row < rows; row++) {
    const inset = row * step * 1.5;
    const from = -tail + inset * 1.6, to = nose - inset;
    if (to <= from) break;
    ctx.fillRect(Math.round(from), -(row + 1) * step, Math.round(to - from), step);
    ctx.fillRect(Math.round(from), row * step, Math.round(to - from), step);
  }
}
