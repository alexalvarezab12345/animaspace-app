# Nexus — Architecture

Mental wellness breathing app. React + TypeScript + Vite. Fully local-first (localStorage). No backend.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript (Vite) |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` (no PostCSS config) |
| Animation | framer-motion |
| Charts | recharts |
| Utilities | clsx |
| Storage | localStorage only |
| Testing | none yet |

---

## Directory Structure

```
src/
├── types/index.ts          — All shared types (see Data Models below)
├── data/sessions.ts        — Static session library (18 sessions)
├── utils/index.ts          — Pure helpers (date, session selector, streak math)
├── store/
│   └── useAppStore.ts      — Single global hook; all state + localStorage I/O
├── components/
│   ├── companion/
│   │   └── Companion.tsx   — Animated SVG blob character
│   ├── checkin/
│   │   └── MoodCheckIn.tsx — 3-button mood selector (anxious/neutral/calm)
│   ├── session/
│   │   ├── SessionPicker.tsx    — Duration picker (3/5/10 min)
│   │   └── BreathingPlayer.tsx  — Full session player (phase timer + circle)
│   ├── progress/
│   │   └── ProgressPanel.tsx    — Stats + 7-day mood chart + session log
│   └── ui/
│       └── BottomNav.tsx   — 3-tab nav (Home / Breathe / Progress)
├── App.tsx                 — Root; tab routing + session lifecycle
├── main.tsx                — Entry point
└── index.css               — Tailwind import + global resets
```

---

## Data Models (`src/types/index.ts`)

```ts
MoodValue = 'anxious' | 'neutral' | 'calm'

MoodEntry       { id, date (YYYY-MM-DD), mood, timestamp }
BreathingSession{ id, title, description, duration (3|5|10),
                  timeOfDay[], moods[], pattern, inhale, hold?,
                  exhale, holdAfterExhale?, audioFile?, tags[] }
SessionLog      { id, sessionId, date, timestamp, duration, mood, completed }
CompanionState  { outfit, mood, animation, streakLevel (0-4), unlockedOutfits[] }
UserProgress    { currentStreak, longestStreak, lastSessionDate, totalSessions,
                  moodEntries[], sessionLog[], companion, onboardingComplete }
```

All persisted as one JSON blob under `localStorage` key `nexus_user_progress`.

---

## State Management (`src/store/useAppStore.ts`)

Single `useAppStore` hook (no external state library). Loads from localStorage on mount, saves on every state change via `useEffect`.

Key actions:
- `checkInMood(mood)` — upserts today's mood entry
- `logSession(log)` — appends session, recalculates streak, unlocks outfits, triggers companion celebration then resets to idle after 3s
- `setCompanionAnimation / Outfit / Mood` — direct companion state setters
- `completeOnboarding()` — sets `onboardingComplete: true`

Streak logic: consecutive days only. Resets to 1 if gap > 1 day.

---

## Session Library (`src/data/sessions.ts`)

18 sessions currently (target: ~40). Each tagged by:
- `timeOfDay`: morning / midday / evening
- `moods`: which moods it's recommended for
- `duration`: 3 / 5 / 10 min
- `pattern`: 4-7-8 / box / coherent / triangle / 2-1-4-1

Selection in `utils/selectSession()`: filters by all three axes, random pick among candidates. Falls back to time-of-day + duration only if no mood match.

---

## Companion System

Pure SVG component. No external assets. Uses SVG `goo` filter (blur + threshold on 3 overlapping circles) to produce an organic blob shape with two ear bumps.

**Files:**
- `src/components/companion/Companion.tsx` — SVG rendering, all cosmetic layers
- `src/components/companion/CompanionWardrobe.tsx` — bottom sheet wardrobe UI
- `src/data/cosmetics.ts` — catalog of all cosmetics + unlock conditions + helpers

**Streak levels** (drives color, glow, and decoration complexity):
| Level | Streak | Color name | Visual additions |
|---|---|---|---|
| 0 | 0–2 days | Mist (blue) | Plain |
| 1 | 3–6 days | Meadow (green) | Ear accent dots |
| 2 | 7–13 days | Dusk (purple) | Inner glow highlight |
| 3 | 14–29 days | Ember (orange) | Crystal facets on body |
| 4 | 30+ days | Solar (gold) | Full facets + shimmer overlay + outer aura |

**4-slot cosmetic system** (each slot independent, unlocked by streak or session count):
| Slot | Type | Options |
|---|---|---|
| hat | `HatCosmetic` | none / flower-crown / halo / laurel / tiara / wizard |
| aura | `AuraCosmetic` | none / sparkles / bubbles / leaves / fireflies |
| pattern | `PatternCosmetic` | none / spots / stripes / swirl / constellation |
| accessory | `AccessoryCosmetic` | none / scarf / cape / wand |

Unlock conditions in `COSMETIC_CATALOG` (`src/data/cosmetics.ts`). `computeUnlocks(streak, sessions)` returns the full set of currently unlocked IDs — called in `logSession()`.

**Companion name**: stored in `companion.name`. Empty on first launch — tapping companion shows inline naming modal. Name displayed below the SVG in the companion's accent color.

**Animation states**: `idle` (float bob) / `breathing` (scale pulse + outer glow ring) / `celebrating` (vertical bounce × 5) / `sleeping` (slow bob + animated z text)

**Eye expressions** (per `CompanionMood`): happy / excited (star glint) / calm (soft squint) / sleepy (half-closed) / anxious (shifted pupils)

---

## App Flow (`src/App.tsx`)

```
Home tab
  └── Companion (idle)
  └── MoodCheckIn → sets todaysMood
  └── [mood set] → SessionPicker appears
       └── pick duration → selectSession() → BreathingPlayer opens (tab switches to Breathe)
            └── companion animation → 'breathing'
            └── complete → logSession() → companion 'celebrating' → back to Home
            └── exit early → logSession(completed:false) → companion 'idle' → back to Home

Breathe tab
  └── Same SessionPicker if no active session
  └── BreathingPlayer if session active

Progress tab
  └── ProgressPanel (stats + chart + log)
```

---

## Breathing Player (`src/components/session/BreathingPlayer.tsx`)

Runs a phase cycle: `inhale → [hold] → exhale → [holdAfterExhale]` on a 1s `setInterval`.
Circle scales up on inhale, holds, scales down on exhale.
Shows phase countdown + overall time remaining. Pause/resume supported.
On finish: celebration screen → `onComplete()` callback → store logs session.

---

## Known Gaps / Next Up

- [ ] Full frontend design pass (typography, color system, spacing, premium feel)
- [ ] Session library incomplete (18/~40 sessions)
- [ ] No audio playback yet (`audioFile` field exists, unused)
- [ ] No onboarding flow (flag exists in store, unused)
- [ ] ProgressPanel Y-axis labels clip on small screens
- [ ] Bundle size warning (recharts is large — consider lazy loading)
- [ ] No tests
