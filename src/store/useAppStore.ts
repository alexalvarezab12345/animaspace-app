import { useState, useEffect, useCallback } from 'react';
import type {
  UserProgress,
  MoodValue,
  SessionLog,
  CompanionMood,
  AnimationState,
  CosmeticSlots,
  HatCosmetic,
  AuraCosmetic,
  PatternCosmetic,
  AccessoryCosmetic,
} from '../types';
import { getTodayDate, isConsecutiveDay, streakToLevel } from '../utils';
import { computeUnlocks } from '../data/cosmetics';

const STORAGE_KEY = 'nexus_user_progress';

function defaultProgress(): UserProgress {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastSessionDate: null,
    totalSessions: 0,
    moodEntries: [],
    sessionLog: [],
    companion: {
      name: '',
      slots: { hat: 'none', aura: 'none', pattern: 'none', accessory: 'none' },
      mood: 'happy',
      animation: 'idle',
      streakLevel: 0,
      unlocked: {
        hats: ['none'],
        auras: ['none'],
        patterns: ['none'],
        accessories: ['none', 'scarf'],  // scarf unlocks after 2 sessions — start with none unlocked
      },
    },
    onboardingComplete: false,
  };
}

function load(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    // Migrate old companion shape (outfit → slots)
    if (parsed.companion && !parsed.companion.slots) {
      const def = defaultProgress();
      parsed.companion = { ...def.companion, name: parsed.companion.name ?? '' };
    }
    return { ...defaultProgress(), ...parsed };
  } catch {
    return defaultProgress();
  }
}

function save(progress: UserProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function useAppStore() {
  const [progress, setProgress] = useState<UserProgress>(load);

  useEffect(() => {
    save(progress);
  }, [progress]);

  const update = useCallback((fn: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => fn(prev));
  }, []);

  const checkInMood = useCallback(
    (mood: MoodValue) => {
      const today = getTodayDate();
      update((prev) => {
        const alreadyToday = prev.moodEntries.some((e) => e.date === today);
        if (alreadyToday) {
          return {
            ...prev,
            moodEntries: prev.moodEntries.map((e) =>
              e.date === today ? { ...e, mood, timestamp: Date.now() } : e
            ),
          };
        }
        return {
          ...prev,
          moodEntries: [
            ...prev.moodEntries,
            { id: crypto.randomUUID(), date: today, mood, timestamp: Date.now() },
          ],
        };
      });
    },
    [update]
  );

  const logSession = useCallback(
    (log: Omit<SessionLog, 'id'>) => {
      const today = getTodayDate();
      update((prev) => {
        const entry: SessionLog = { ...log, id: crypto.randomUUID() };

        const isNewDay = prev.lastSessionDate !== today;
        let streak = prev.currentStreak;
        if (isNewDay) {
          streak = isConsecutiveDay(prev.lastSessionDate, today)
            ? prev.currentStreak + 1
            : 1;
        }
        const longest = Math.max(prev.longestStreak, streak);
        const level = streakToLevel(streak);
        const newTotal = prev.totalSessions + 1;

        const unlocked = computeUnlocks(streak, newTotal);

        return {
          ...prev,
          sessionLog: [...prev.sessionLog, entry],
          totalSessions: newTotal,
          currentStreak: streak,
          longestStreak: longest,
          lastSessionDate: isNewDay ? today : prev.lastSessionDate,
          companion: {
            ...prev.companion,
            streakLevel: level,
            unlocked,
            animation: 'celebrating',
            mood: 'excited',
          },
        };
      });

      setTimeout(() => {
        update((prev) => ({
          ...prev,
          companion: { ...prev.companion, animation: 'idle', mood: 'happy' },
        }));
      }, 3000);
    },
    [update]
  );

  const setCompanionName = useCallback(
    (name: string) => {
      update((prev) => ({ ...prev, companion: { ...prev.companion, name } }));
    },
    [update]
  );

  const setCosmeticSlot = useCallback(
    (slot: keyof CosmeticSlots, value: HatCosmetic | AuraCosmetic | PatternCosmetic | AccessoryCosmetic) => {
      update((prev) => ({
        ...prev,
        companion: {
          ...prev.companion,
          slots: { ...prev.companion.slots, [slot]: value },
        },
      }));
    },
    [update]
  );

  const setCompanionAnimation = useCallback(
    (animation: AnimationState) => {
      update((prev) => ({ ...prev, companion: { ...prev.companion, animation } }));
    },
    [update]
  );

  const setCompanionMood = useCallback(
    (mood: CompanionMood) => {
      update((prev) => ({ ...prev, companion: { ...prev.companion, mood } }));
    },
    [update]
  );

  const completeOnboarding = useCallback(() => {
    update((prev) => ({ ...prev, onboardingComplete: true }));
  }, [update]);

  const todaysMood = (() => {
    const today = getTodayDate();
    return progress.moodEntries.find((e) => e.date === today)?.mood ?? null;
  })();

  const todaysSessions = (() => {
    const today = getTodayDate();
    return progress.sessionLog.filter((s) => s.date === today);
  })();

  return {
    progress,
    todaysMood,
    todaysSessions,
    checkInMood,
    logSession,
    setCompanionName,
    setCosmeticSlot,
    setCompanionAnimation,
    setCompanionMood,
    completeOnboarding,
  };
}
