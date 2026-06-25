import type { HatCosmetic, AuraCosmetic, PatternCosmetic, AccessoryCosmetic } from '../types';

export type UnlockCondition =
  | { type: 'streak'; days: number }
  | { type: 'sessions'; count: number }
  | null;

export interface CosmeticItem {
  id: string;
  label: string;
  emoji: string;
  unlock: UnlockCondition;
  unlockLabel: string;
}

export const COSMETIC_CATALOG: {
  hats: CosmeticItem[];
  auras: CosmeticItem[];
  patterns: CosmeticItem[];
  accessories: CosmeticItem[];
} = {
  hats: [
    { id: 'none',         label: 'None',        emoji: '—',  unlock: null,                          unlockLabel: 'Default' },
    { id: 'flower-crown', label: 'Flower Crown', emoji: '🌸', unlock: { type: 'sessions', count: 5 }, unlockLabel: '5 sessions' },
    { id: 'halo',         label: 'Halo',         emoji: '🌟', unlock: { type: 'streak', days: 7 },    unlockLabel: '7-day streak' },
    { id: 'laurel',       label: 'Laurel',       emoji: '🌿', unlock: { type: 'streak', days: 14 },   unlockLabel: '14-day streak' },
    { id: 'tiara',        label: 'Tiara',        emoji: '👑', unlock: { type: 'sessions', count: 20 }, unlockLabel: '20 sessions' },
    { id: 'wizard',       label: 'Wizard Hat',   emoji: '🧙', unlock: { type: 'streak', days: 30 },   unlockLabel: '30-day streak' },
  ] as CosmeticItem[],
  auras: [
    { id: 'none',       label: 'None',      emoji: '—',  unlock: null,                           unlockLabel: 'Default' },
    { id: 'sparkles',   label: 'Sparkles',  emoji: '✨', unlock: { type: 'streak', days: 3 },    unlockLabel: '3-day streak' },
    { id: 'bubbles',    label: 'Bubbles',   emoji: '🫧', unlock: { type: 'sessions', count: 5 },  unlockLabel: '5 sessions' },
    { id: 'leaves',     label: 'Leaves',    emoji: '🍃', unlock: { type: 'sessions', count: 10 }, unlockLabel: '10 sessions' },
    { id: 'fireflies',  label: 'Fireflies', emoji: '🔆', unlock: { type: 'streak', days: 21 },   unlockLabel: '21-day streak' },
  ] as CosmeticItem[],
  patterns: [
    { id: 'none',          label: 'None',          emoji: '—',  unlock: null,                           unlockLabel: 'Default' },
    { id: 'spots',         label: 'Spots',         emoji: '⚪', unlock: { type: 'sessions', count: 3 },  unlockLabel: '3 sessions' },
    { id: 'stripes',       label: 'Stripes',       emoji: '〰️', unlock: { type: 'streak', days: 5 },    unlockLabel: '5-day streak' },
    { id: 'swirl',         label: 'Swirl',         emoji: '🌀', unlock: { type: 'sessions', count: 12 }, unlockLabel: '12 sessions' },
    { id: 'constellation', label: 'Constellation', emoji: '⭐', unlock: { type: 'streak', days: 14 },   unlockLabel: '14-day streak' },
  ] as CosmeticItem[],
  accessories: [
    { id: 'none',  label: 'None',  emoji: '—',  unlock: null,                           unlockLabel: 'Default' },
    { id: 'scarf', label: 'Scarf', emoji: '🧣', unlock: { type: 'sessions', count: 2 },  unlockLabel: '2 sessions' },
    { id: 'cape',  label: 'Cape',  emoji: '🦸', unlock: { type: 'streak', days: 7 },    unlockLabel: '7-day streak' },
    { id: 'wand',  label: 'Wand',  emoji: '🪄', unlock: { type: 'sessions', count: 25 }, unlockLabel: '25 sessions' },
  ] as CosmeticItem[],
};

export function isUnlocked(
  item: CosmeticItem,
  streak: number,
  totalSessions: number
): boolean {
  if (!item.unlock) return true;
  if (item.unlock.type === 'streak') return streak >= item.unlock.days;
  return totalSessions >= item.unlock.count;
}

// Returns all IDs that should now be unlocked given current stats
export function computeUnlocks(streak: number, sessions: number) {
  const check = (items: CosmeticItem[]) =>
    items.filter((i) => isUnlocked(i, streak, sessions)).map((i) => i.id);
  return {
    hats:        check(COSMETIC_CATALOG.hats)        as HatCosmetic[],
    auras:       check(COSMETIC_CATALOG.auras)       as AuraCosmetic[],
    patterns:    check(COSMETIC_CATALOG.patterns)    as PatternCosmetic[],
    accessories: check(COSMETIC_CATALOG.accessories) as AccessoryCosmetic[],
  };
}
