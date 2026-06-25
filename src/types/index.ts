// ─── Mood ────────────────────────────────────────────────────────────────────

export type MoodValue = 'anxious' | 'neutral' | 'calm';

export interface MoodEntry {
  id: string;
  date: string;          // ISO date string YYYY-MM-DD
  mood: MoodValue;
  timestamp: number;
}

// ─── Session ─────────────────────────────────────────────────────────────────

export type SessionDuration = 3 | 5 | 10;
export type SessionTimeOfDay = 'morning' | 'midday' | 'evening';
export type BreathingPattern = '4-7-8' | 'box' | 'coherent' | 'triangle' | '2-1-4-1';

export interface BreathingSession {
  id: string;
  title: string;
  description: string;
  duration: SessionDuration;
  timeOfDay: SessionTimeOfDay[];
  moods: MoodValue[];
  pattern: BreathingPattern;
  inhale: number;
  hold?: number;
  exhale: number;
  holdAfterExhale?: number;
  audioFile?: string;
  tags: string[];
}

export interface SessionLog {
  id: string;
  sessionId: string;
  date: string;                     // YYYY-MM-DD
  timestamp: number;
  duration: SessionDuration;
  mood: MoodValue;
  completed: boolean;
}

// ─── Companion ───────────────────────────────────────────────────────────────

export type CompanionMood = 'happy' | 'calm' | 'excited' | 'sleepy' | 'anxious';
export type AnimationState = 'idle' | 'breathing' | 'celebrating' | 'sleeping';

export type HatCosmetic = 'none' | 'flower-crown' | 'halo' | 'laurel' | 'tiara' | 'wizard';
export type AuraCosmetic = 'none' | 'sparkles' | 'bubbles' | 'leaves' | 'fireflies';
export type PatternCosmetic = 'none' | 'spots' | 'stripes' | 'swirl' | 'constellation';
export type AccessoryCosmetic = 'none' | 'scarf' | 'cape' | 'wand';

export interface CosmeticSlots {
  hat: HatCosmetic;
  aura: AuraCosmetic;
  pattern: PatternCosmetic;
  accessory: AccessoryCosmetic;
}

export interface UnlockedCosmetics {
  hats: HatCosmetic[];
  auras: AuraCosmetic[];
  patterns: PatternCosmetic[];
  accessories: AccessoryCosmetic[];
}

export interface CompanionState {
  name: string;
  slots: CosmeticSlots;
  mood: CompanionMood;
  animation: AnimationState;
  streakLevel: number;              // 0–4, drives visual evolution
  unlocked: UnlockedCosmetics;
}

// ─── User / Progress ─────────────────────────────────────────────────────────

export interface UserProgress {
  currentStreak: number;
  longestStreak: number;
  lastSessionDate: string | null;
  totalSessions: number;
  moodEntries: MoodEntry[];
  sessionLog: SessionLog[];
  companion: CompanionState;
  onboardingComplete: boolean;
}
