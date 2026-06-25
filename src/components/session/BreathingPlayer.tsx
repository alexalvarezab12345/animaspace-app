import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BreathingSession, MoodValue, SessionDuration } from '../../types';

interface Props {
  session: BreathingSession;
  mood: MoodValue;
  onComplete: (log: { sessionId: string; date: string; timestamp: number; duration: SessionDuration; mood: MoodValue; completed: boolean }) => void;
  onExit: () => void;
}

interface PhaseConfig {
  label: string;
  duration: number;
  instruction: string;
}

function buildCycle(session: BreathingSession): PhaseConfig[] {
  const phases: PhaseConfig[] = [
    { label: 'inhale', duration: session.inhale, instruction: 'Breathe in' },
  ];
  if (session.hold) {
    phases.push({ label: 'hold', duration: session.hold, instruction: 'Hold' });
  }
  phases.push({ label: 'exhale', duration: session.exhale, instruction: 'Breathe out' });
  if (session.holdAfterExhale) {
    phases.push({ label: 'holdAfterExhale', duration: session.holdAfterExhale, instruction: 'Hold' });
  }
  return phases;
}

function getTodayDate() {
  return new Date().toISOString().split('T')[0];
}

export function BreathingPlayer({ session, mood, onComplete, onExit }: Props) {
  const totalSeconds = session.duration * 60;
  const cycle = buildCycle(session);

  const [elapsed, setElapsed] = useState(0);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseElapsed, setPhaseElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState(false);

  const currentPhase = cycle[phaseIndex];
  const progress = elapsed / totalSeconds;
  const phaseProgress = phaseElapsed / currentPhase.duration;

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const advance = useCallback(() => {
    setPhaseElapsed((pe) => {
      const next = pe + 1;
      if (next >= currentPhase.duration) {
        setPhaseIndex((pi) => (pi + 1) % cycle.length);
        return 0;
      }
      return next;
    });
    setElapsed((e) => {
      const next = e + 1;
      if (next >= totalSeconds) {
        setFinished(true);
        setRunning(false);
      }
      return next;
    });
  }, [currentPhase.duration, cycle.length, totalSeconds]);

  useEffect(() => {
    if (!running) {
      if (tickRef.current) clearInterval(tickRef.current);
      return;
    }
    tickRef.current = setInterval(advance, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [running, advance]);

  const handleComplete = useCallback(() => {
    onComplete({
      sessionId: session.id,
      date: getTodayDate(),
      timestamp: Date.now(),
      duration: session.duration,
      mood,
      completed: true,
    });
  }, [session, mood, onComplete]);

  const handleEarlyExit = useCallback(() => {
    onComplete({
      sessionId: session.id,
      date: getTodayDate(),
      timestamp: Date.now(),
      duration: session.duration,
      mood,
      completed: false,
    });
    onExit();
  }, [session, mood, onComplete, onExit]);

  const isInhale = currentPhase.label === 'inhale';
  const circleScale = isInhale
    ? 1 + phaseProgress * 0.3
    : currentPhase.label === 'exhale'
    ? 1.3 - phaseProgress * 0.3
    : 1.15;

  const remaining = totalSeconds - elapsed;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-6 py-8"
      >
        <div className="text-5xl">🎉</div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">Session Complete!</h2>
          <p className="text-gray-500 mt-1">{session.title} · {session.duration} min</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleComplete}
          className="px-8 py-3 bg-indigo-500 text-white font-semibold rounded-xl shadow hover:bg-indigo-600 transition-colors"
        >
          Continue
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-1">
        <button onClick={handleEarlyExit} className="text-gray-400 hover:text-gray-600 text-sm">
          ✕ Exit
        </button>
        <span className="text-sm font-medium text-gray-500">{session.title}</span>
        <span className="text-sm font-mono text-gray-400">
          {mins}:{secs.toString().padStart(2, '0')}
        </span>
      </div>

      {/* Overall progress bar */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-indigo-400 rounded-full"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Breathing circle */}
      <div className="relative flex items-center justify-center" style={{ width: 200, height: 200 }}>
        {/* Outer ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-indigo-200"
          animate={{ scale: circleScale, opacity: 0.5 }}
          transition={{ ease: 'easeInOut', duration: 0.5 }}
        />
        {/* Main circle */}
        <motion.div
          className="absolute inset-4 rounded-full bg-gradient-to-br from-indigo-300 to-purple-300"
          animate={{ scale: circleScale }}
          transition={{ ease: 'easeInOut', duration: 0.5 }}
        />
        {/* Phase label */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPhase.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="relative z-10 text-center"
          >
            <p className="text-white font-semibold text-lg drop-shadow">{currentPhase.instruction}</p>
            <p className="text-white/80 text-sm font-mono mt-0.5">
              {currentPhase.duration - phaseElapsed}s
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pattern name */}
      <p className="text-xs text-gray-400 uppercase tracking-widest">{session.pattern} breathing</p>

      {/* Pause/Resume */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setRunning((r) => !r)}
        className="px-6 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium text-sm transition-colors"
      >
        {running ? 'Pause' : 'Resume'}
      </motion.button>
    </div>
  );
}
