import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import type { MoodValue } from '../../types';

interface Props {
  current: MoodValue | null;
  onSelect: (mood: MoodValue) => void;
}

const MOODS: { value: MoodValue; label: string; emoji: string; color: string; bg: string }[] = [
  { value: 'anxious', label: 'Anxious', emoji: '😰', color: '#E07B39', bg: '#FEF0E7' },
  { value: 'neutral', label: 'Neutral', emoji: '😐', color: '#6BB8D4', bg: '#E8F5FB' },
  { value: 'calm',    label: 'Calm',    emoji: '😌', color: '#6AAF74', bg: '#EEF7EF' },
];

export function MoodCheckIn({ current, onSelect }: Props) {
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-gray-500 font-medium tracking-wide uppercase">
        How are you feeling right now?
      </p>

      <div className="flex gap-3">
        {MOODS.map((m) => {
          const selected = current === m.value;
          return (
            <motion.button
              key={m.value}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(m.value)}
              className={clsx(
                'flex flex-col items-center gap-2 px-5 py-4 rounded-2xl border-2 transition-all',
                selected
                  ? 'shadow-md'
                  : 'border-transparent bg-gray-50 hover:bg-gray-100'
              )}
              style={
                selected
                  ? { borderColor: m.color, background: m.bg }
                  : {}
              }
            >
              <span className="text-3xl">{m.emoji}</span>
              <span
                className="text-xs font-semibold"
                style={selected ? { color: m.color } : { color: '#9CA3AF' }}
              >
                {m.label}
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {current && (
          <motion.p
            key={current}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-gray-400"
          >
            Logged — tap again to change
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
