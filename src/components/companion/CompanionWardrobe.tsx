import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import type { CosmeticSlots, HatCosmetic, AuraCosmetic, PatternCosmetic, AccessoryCosmetic, UnlockedCosmetics } from '../../types';
import { COSMETIC_CATALOG, isUnlocked } from '../../data/cosmetics';

interface Props {
  slots: CosmeticSlots;
  unlocked: UnlockedCosmetics;
  totalSessions: number;
  currentStreak: number;
  onEquip: (slot: keyof CosmeticSlots, id: string) => void;
  onClose: () => void;
}

type SlotKey = keyof CosmeticSlots;

const TABS: { key: SlotKey; label: string; emoji: string }[] = [
  { key: 'hat',       label: 'Hats',       emoji: '🎩' },
  { key: 'aura',      label: 'Aura',       emoji: '✨' },
  { key: 'pattern',   label: 'Pattern',    emoji: '🎨' },
  { key: 'accessory', label: 'Accessory',  emoji: '🎀' },
];

export function CompanionWardrobe({ slots, unlocked, totalSessions, currentStreak, onEquip, onClose }: Props) {
  const [activeTab, setActiveTab] = useState<SlotKey>('hat');

  const catalog = COSMETIC_CATALOG[`${activeTab}s` as keyof typeof COSMETIC_CATALOG];
  const currentEquipped = slots[activeTab];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col justify-end"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      {/* Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-t-3xl shadow-2xl max-h-[70vh] flex flex-col"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        <div className="px-5 pt-2 pb-4">
          <h2 className="text-lg font-bold text-gray-800 text-center">Wardrobe</h2>
          <p className="text-xs text-center text-gray-400 mt-0.5">
            {currentStreak}d streak · {totalSessions} sessions total
          </p>
        </div>

        {/* Slot tabs */}
        <div className="flex gap-1 px-4 mb-4">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'flex-1 flex flex-col items-center gap-0.5 py-2 rounded-xl text-xs font-semibold transition-all',
                activeTab === tab.key
                  ? 'bg-indigo-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              )}
            >
              <span className="text-base">{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Items grid */}
        <div className="overflow-y-auto px-4 pb-6 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="grid grid-cols-3 gap-3"
            >
              {catalog.map((item) => {
                const unlockable = isUnlocked(item, currentStreak, totalSessions);
                const equipped = currentEquipped === item.id;

                return (
                  <motion.button
                    key={item.id}
                    whileHover={unlockable ? { scale: 1.04 } : {}}
                    whileTap={unlockable ? { scale: 0.96 } : {}}
                    onClick={() => unlockable && onEquip(activeTab, item.id)}
                    className={clsx(
                      'flex flex-col items-center gap-1 pt-3 pb-2 px-2 rounded-2xl border-2 transition-all relative overflow-hidden',
                      equipped
                        ? 'border-indigo-400 bg-indigo-50'
                        : unlockable
                        ? 'border-transparent bg-gray-50 hover:bg-gray-100'
                        : 'border-transparent bg-gray-50 cursor-not-allowed'
                    )}
                    style={!unlockable ? { opacity: 1 } : {}}
                  >
                    {/* Dim overlay for locked items */}
                    {!unlockable && (
                      <div className="absolute inset-0 bg-white/50 rounded-2xl" />
                    )}

                    <span className="text-2xl relative z-10">{item.emoji}</span>
                    <span className={clsx(
                      'text-[11px] font-semibold text-center leading-tight relative z-10',
                      equipped ? 'text-indigo-500' : unlockable ? 'text-gray-600' : 'text-gray-400'
                    )}>
                      {item.label}
                    </span>

                    {/* Lock condition — sits below label, doesn't overlap */}
                    {!unlockable && (
                      <span className="text-[9px] text-gray-400 font-medium text-center leading-tight relative z-10 mt-0.5">
                        {item.unlockLabel}
                      </span>
                    )}

                    {/* Equipped badge */}
                    {equipped && (
                      <div className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-indigo-500 rounded-full flex items-center justify-center">
                        <span className="text-[8px] text-white font-bold">✓</span>
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
