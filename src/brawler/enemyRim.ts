import type { BrawlerEnemy } from './types';

/**
 * Rim colour/strength per enemy kind (C03/C04). The rim is a flat-colour copy
 * of the sprite stamped at four offsets behind it; `lift` additionally
 * brightens the sprite itself (screen blend) for the darkest armour.
 */
export const ENEMY_RIM: Record<BrawlerEnemy['kind'], { colour: string; alpha: number; lift: number }> = {
  raider: { colour: '#c9a2ff', alpha: .9, lift: .34 },
  shocker: { colour: '#63f1ea', alpha: .7, lift: .16 },
  bruiser: { colour: '#ffb078', alpha: .55, lift: 0 },
  boss: { colour: '#ff6b86', alpha: .8, lift: .12 },
};
export const RIM_OFFSETS = [[-2, 0], [2, 0], [0, -2], [0, 2]] as const;
