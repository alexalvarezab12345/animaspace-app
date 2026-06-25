import { useState, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from './store/useAppStore';
import { Companion } from './components/companion/Companion';
import { CompanionWardrobe } from './components/companion/CompanionWardrobe';
import { MoodCheckIn } from './components/checkin/MoodCheckIn';
import { SessionPicker } from './components/session/SessionPicker';
import { BreathingPlayer } from './components/session/BreathingPlayer';
import { ProgressPanel } from './components/progress/ProgressPanel';
import { BottomNav, type NavTab } from './components/ui/BottomNav';
import type { BreathingSession, SessionDuration, CosmeticSlots } from './types';
import { getTimeOfDay } from './utils';

const TIME_GREETING: Record<string, string> = {
  morning: 'Good morning',
  midday:  'Good afternoon',
  evening: 'Good evening',
};

export default function App() {
  const store = useAppStore();
  const [tab, setTab] = useState<NavTab>('home');
  const [activeSession, setActiveSession] = useState<BreathingSession | null>(null);
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [namingMode, setNamingMode] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  const timeOfDay = getTimeOfDay();

  const handleCompanionTap = () => {
    if (!store.progress.companion.name) {
      setNamingMode(true);
      setTimeout(() => nameRef.current?.focus(), 100);
    } else {
      setShowWardrobe(true);
    }
  };

  const handleNameSubmit = () => {
    const trimmed = nameInput.trim();
    if (trimmed) {
      store.setCompanionName(trimmed);
      setNamingMode(false);
      setNameInput('');
    }
  };

  const handleSessionStart = (session: BreathingSession, _duration: SessionDuration) => {
    setActiveSession(session);
    store.setCompanionAnimation('breathing');
    setTab('session');
  };

  const handleSessionComplete = (log: Parameters<typeof store.logSession>[0]) => {
    store.logSession(log);
    setActiveSession(null);
    setTab('home');
  };

  const handleSessionExit = () => {
    setActiveSession(null);
    store.setCompanionAnimation('idle');
    setTab('home');
  };

  const handleEquip = (slot: keyof CosmeticSlots, id: string) => {
    store.setCosmeticSlot(slot, id as never);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-indigo-50 flex flex-col">
      <main className="flex-1 overflow-y-auto pb-24 px-4 pt-6 max-w-md mx-auto w-full">
        <AnimatePresence mode="wait">
          {/* ── Home tab ── */}
          {tab === 'home' && (
            <motion.div key="home"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
              className="flex flex-col gap-6"
            >
              {/* Companion + greeting */}
              <div className="flex flex-col items-center gap-3 pt-4">
                <Companion
                  state={store.progress.companion}
                  size="lg"
                  onClick={handleCompanionTap}
                />

                {/* Naming mode */}
                <AnimatePresence>
                  {namingMode && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 w-full flex flex-col items-center gap-3"
                    >
                      <p className="text-sm font-semibold text-gray-700">What will you call them?</p>
                      <input
                        ref={nameRef}
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                        maxLength={16}
                        placeholder="Enter a name…"
                        className="w-full text-center text-base font-medium border-b-2 border-indigo-300 focus:border-indigo-500 outline-none pb-1 bg-transparent text-gray-800 placeholder-gray-300"
                      />
                      <div className="flex gap-2 w-full">
                        <button onClick={() => setNamingMode(false)}
                          className="flex-1 py-2 rounded-xl bg-gray-100 text-gray-500 text-sm font-medium">
                          Cancel
                        </button>
                        <button onClick={handleNameSubmit}
                          className="flex-1 py-2 rounded-xl bg-indigo-500 text-white text-sm font-semibold disabled:opacity-40"
                          disabled={!nameInput.trim()}>
                          Save
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="text-center">
                  <h1 className="text-2xl font-bold text-gray-800">
                    {TIME_GREETING[timeOfDay]} ✨
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {store.progress.currentStreak > 0
                      ? `🔥 ${store.progress.currentStreak}-day streak — keep it up!`
                      : 'Start your first breathing session today'}
                  </p>
                </div>
              </div>

              {/* Mood check-in */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <MoodCheckIn current={store.todaysMood} onSelect={store.checkInMood} />
              </div>

              {/* Session picker */}
              <AnimatePresence>
                {store.todaysMood && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 overflow-hidden"
                  >
                    <p className="text-center font-semibold text-gray-700 mb-4">Ready to breathe?</p>
                    <SessionPicker mood={store.todaysMood} onStart={handleSessionStart} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Today's sessions badge */}
              {store.todaysSessions.length > 0 && (
                <div className="bg-indigo-50 rounded-xl px-4 py-3 flex items-center gap-2 border border-indigo-100">
                  <span className="text-lg">✅</span>
                  <p className="text-sm text-indigo-700 font-medium">
                    {store.todaysSessions.length} session{store.todaysSessions.length > 1 ? 's' : ''} done today
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* ── Breathe tab ── */}
          {tab === 'session' && (
            <motion.div key="session"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            >
              {activeSession ? (
                <BreathingPlayer
                  session={activeSession}
                  mood={store.todaysMood ?? 'neutral'}
                  onComplete={handleSessionComplete}
                  onExit={handleSessionExit}
                />
              ) : (
                <div className="flex flex-col gap-6 pt-4">
                  <div className="flex flex-col items-center gap-3">
                    <Companion state={store.progress.companion} size="md" onClick={handleCompanionTap} />
                    <h2 className="text-xl font-bold text-gray-800">Start a session</h2>
                  </div>
                  {store.todaysMood ? (
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                      <SessionPicker mood={store.todaysMood} onStart={handleSessionStart} />
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center">
                      <p className="text-gray-500">Check in your mood on the Home tab first</p>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* ── Progress tab ── */}
          {tab === 'progress' && (
            <motion.div key="progress"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
              className="pt-4"
            >
              <h2 className="text-xl font-bold text-gray-800 mb-5">Your Progress</h2>
              <ProgressPanel progress={store.progress} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav active={tab} onChange={setTab} />

      {/* Wardrobe sheet */}
      <AnimatePresence>
        {showWardrobe && (
          <CompanionWardrobe
            slots={store.progress.companion.slots}
            unlocked={store.progress.companion.unlocked}
            totalSessions={store.progress.totalSessions}
            currentStreak={store.progress.currentStreak}
            onEquip={handleEquip}
            onClose={() => setShowWardrobe(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
