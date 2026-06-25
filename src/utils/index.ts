import type { MoodValue, SessionTimeOfDay, SessionDuration, BreathingSession } from '../types';
import { SESSION_LIBRARY } from '../data/sessions';

export function getTodayDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function getTimeOfDay(): SessionTimeOfDay {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'midday';
  return 'evening';
}

export function selectSession(
  mood: MoodValue,
  duration: SessionDuration,
  timeOfDay: SessionTimeOfDay,
  excludeIds: string[] = []
): BreathingSession | null {
  const candidates = SESSION_LIBRARY.filter(
    (s) =>
      s.duration === duration &&
      s.timeOfDay.includes(timeOfDay) &&
      s.moods.includes(mood) &&
      !excludeIds.includes(s.id)
  );

  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  // Fallback: relax mood constraint
  const fallback = SESSION_LIBRARY.filter(
    (s) =>
      s.duration === duration &&
      s.timeOfDay.includes(timeOfDay) &&
      !excludeIds.includes(s.id)
  );
  return fallback.length > 0
    ? fallback[Math.floor(Math.random() * fallback.length)]
    : null;
}

export function streakToLevel(streak: number): number {
  if (streak >= 30) return 4;
  if (streak >= 14) return 3;
  if (streak >= 7) return 2;
  if (streak >= 3) return 1;
  return 0;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function isConsecutiveDay(lastDate: string | null, today: string): boolean {
  if (!lastDate) return false;
  const last = new Date(lastDate + 'T00:00:00');
  const now = new Date(today + 'T00:00:00');
  const diff = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);
  return diff === 1;
}
