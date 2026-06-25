import { useState } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { MoodValue, SessionDuration, BreathingSession } from '../../types';
import { selectSession, getTimeOfDay } from '../../utils';

interface Props {
  mood: MoodValue;
  onStart: (session: BreathingSession, duration: SessionDuration) => void;
}

const DURATION_OPTIONS: { value: SessionDuration; label: string; desc: string }[] = [
  { value: 3,  label: '3 min', desc: 'Quick refresh' },
  { value: 5,  label: '5 min', desc: 'Balanced session' },
  { value: 10, label: '10 min', desc: 'Deep practice' },
];

export function SessionPicker({ mood, onStart }: Props) {
  const [selected, setSelected] = useState<SessionDuration | null>(null);
  const timeOfDay = getTimeOfDay();

  const handlePick = (duration: SessionDuration) => {
    setSelected(duration);
    const session = selectSession(mood, duration, timeOfDay);
    if (session) onStart(session, duration);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-center text-gray-500 font-medium">
        How much time do you have?
      </p>
      <div className="flex gap-3 justify-center">
        {DURATION_OPTIONS.map((opt) => (
          <motion.button
            key={opt.value}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handlePick(opt.value)}
            className={clsx(
              'flex flex-col items-center px-4 py-3 rounded-xl border-2 transition-all min-w-[80px]',
              selected === opt.value
                ? 'border-indigo-400 bg-indigo-50'
                : 'border-transparent bg-gray-50 hover:bg-gray-100'
            )}
          >
            <span className="text-base font-bold text-gray-700">{opt.label}</span>
            <span className="text-xs text-gray-400">{opt.desc}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
