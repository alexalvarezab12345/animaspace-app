import { motion, AnimatePresence } from 'framer-motion';
import type { TargetAndTransition } from 'framer-motion';
import type { CompanionState } from '../../types';

interface Props {
  state: CompanionState;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

// ─── Level palette ────────────────────────────────────────────────────────────
// Each level changes body color, accent, and what decorations appear.
const LEVEL = [
  { body: '#C2DFF0', inner: '#E4F3FC', accent: '#7FB3D3', iris: '#5A9BB8', name: 'Mist'    }, // 0
  { body: '#B8E0C0', inner: '#D8F2DC', accent: '#72B880', iris: '#4A9B5C', name: 'Meadow'  }, // 1
  { body: '#D4C0F0', inner: '#EBE0FF', accent: '#9B7ED4', iris: '#7B5EA7', name: 'Dusk'    }, // 2
  { body: '#FFD0A0', inner: '#FFE8CC', accent: '#F4A261', iris: '#D4651C', name: 'Ember'   }, // 3
  { body: '#FFE680', inner: '#FFF5C0', accent: '#FFB300', iris: '#D4900A', name: 'Solar'   }, // 4
];

const SIZE_PX = { sm: 80, md: 130, lg: 190 };

// ─── Body animation per state ─────────────────────────────────────────────────
const BODY_ANIM: Record<string, TargetAndTransition> = {
  idle:        { y: [0, -5, 0],          transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' as const } },
  breathing:   { scale: [1, 1.07, 1],    transition: { duration: 4,   repeat: Infinity, ease: 'easeInOut' as const } },
  celebrating: { y: [0, -14, 0, -8, 0],  transition: { duration: 0.55, repeat: 5,      ease: 'easeOut' as const } },
  sleeping:    { y: [0, 4, 0],           transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' as const } },
};

// ─── Eyes ────────────────────────────────────────────────────────────────────
function Eye({ cx, cy, mood, iris, size = 1 }: { cx: number; cy: number; mood: string; iris: string; size?: number }) {
  const r = { sclera: 9 * size, iris: 6.5 * size, pupil: 4.5 * size };

  if (mood === 'sleepy') {
    // Half-closed: sclera clipped by a rect across the bottom half
    return (
      <g transform={`translate(${cx},${cy})`}>
        <clipPath id={`sleep-clip-${cx}`}>
          <rect x={-r.sclera} y={-r.sclera} width={r.sclera * 2} height={r.sclera} />
        </clipPath>
        <circle r={r.sclera} fill="white" clipPath={`url(#sleep-clip-${cx})`} />
        <circle r={r.iris} fill={iris} clipPath={`url(#sleep-clip-${cx})`} />
        <circle r={r.pupil} fill="#1a1a2e" clipPath={`url(#sleep-clip-${cx})`} />
        <line x1={-r.sclera} y1={0} x2={r.sclera} y2={0} stroke="#555" strokeWidth="1.5" />
      </g>
    );
  }

  if (mood === 'excited') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={r.sclera * 1.1} fill="white" />
        <circle r={r.iris * 1.1} fill={iris} />
        <circle r={r.pupil} fill="#1a1a2e" />
        <circle cx={r.pupil * 0.5} cy={-r.pupil * 0.5} r={r.pupil * 0.35} fill="white" opacity="0.9" />
        <circle cx={-r.pupil * 0.5} cy={r.pupil * 0.6} r={r.pupil * 0.2} fill="white" opacity="0.6" />
        {/* Star glint */}
        <path d={`M 0 ${-r.sclera * 0.75} L 1 -1 L ${r.sclera * 0.75} 0 L 1 1 L 0 ${r.sclera * 0.75} L -1 1 L ${-r.sclera * 0.75} 0 L -1 -1 Z`}
          fill="white" opacity="0.7" />
      </g>
    );
  }

  if (mood === 'anxious') {
    return (
      <g transform={`translate(${cx},${cy})`}>
        <circle r={r.sclera} fill="white" />
        <circle r={r.iris} fill={iris} cx={-1} cy={1} />
        <circle r={r.pupil * 0.8} fill="#1a1a2e" cx={-1} cy={1} />
        <circle cx={r.pupil * 0.3 - 1} cy={r.pupil * 0.3 + 1 - r.pupil * 0.5} r={r.pupil * 0.28} fill="white" opacity="0.8" />
      </g>
    );
  }

  if (mood === 'calm') {
    // Soft squint — top eyelid clips the top ~25%
    return (
      <g transform={`translate(${cx},${cy})`}>
        <clipPath id={`calm-clip-${cx}`}>
          <rect x={-r.sclera} y={-r.sclera * 0.6} width={r.sclera * 2} height={r.sclera * 2} />
        </clipPath>
        <circle r={r.sclera} fill="white" clipPath={`url(#calm-clip-${cx})`} />
        <circle r={r.iris} fill={iris} clipPath={`url(#calm-clip-${cx})`} />
        <circle r={r.pupil} fill="#1a1a2e" clipPath={`url(#calm-clip-${cx})`} />
        <circle cx={r.pupil * 0.4} cy={-r.pupil * 0.4} r={r.pupil * 0.3} fill="white" opacity="0.85" clipPath={`url(#calm-clip-${cx})`} />
        <path d={`M ${-r.sclera} ${-r.sclera * 0.6} Q 0 ${-r.sclera * 1.1} ${r.sclera} ${-r.sclera * 0.6}`}
          stroke="#555" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  // happy (default)
  return (
    <g transform={`translate(${cx},${cy})`}>
      <circle r={r.sclera} fill="white" />
      <circle r={r.iris} fill={iris} />
      <circle r={r.pupil} fill="#1a1a2e" />
      <circle cx={r.pupil * 0.45} cy={-r.pupil * 0.45} r={r.pupil * 0.32} fill="white" opacity="0.9" />
      <circle cx={-r.pupil * 0.4} cy={r.pupil * 0.55} r={r.pupil * 0.18} fill="white" opacity="0.55" />
    </g>
  );
}

// ─── Mouth ────────────────────────────────────────────────────────────────────
function Mouth({ mood }: { mood: string }) {
  if (mood === 'excited')
    return <path d="M 44 102 Q 60 114 76 102" stroke="#555" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  if (mood === 'sleepy')
    return <path d="M 50 104 Q 60 107 70 104" stroke="#888" strokeWidth="2" fill="none" strokeLinecap="round" />;
  if (mood === 'anxious')
    return <path d="M 46 106 Q 60 100 74 106" stroke="#555" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  if (mood === 'calm')
    return <path d="M 48 104 Q 60 109 72 104" stroke="#666" strokeWidth="2" fill="none" strokeLinecap="round" />;
  return <path d="M 46 103 Q 60 113 74 103" stroke="#555" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
}

// ─── Cosmetic: Hats ───────────────────────────────────────────────────────────
function Hat({ hat, accent }: { hat: string; accent: string }) {
  if (hat === 'halo') return (
    <motion.ellipse cx="60" cy="38" rx="22" ry="6"
      fill="none" stroke="#FFD700" strokeWidth="3.5"
      animate={{ opacity: [0.7, 1, 0.7], scaleX: [1, 1.04, 1] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' as const }}
    />
  );

  if (hat === 'flower-crown') {
    const flowers = [
      { x: 36, y: 47, c: '#FF9EC4' },
      { x: 46, y: 38, c: '#FFCF6B' },
      { x: 60, y: 35, c: '#FF9EC4' },
      { x: 74, y: 38, c: '#A8E6A3' },
      { x: 84, y: 47, c: '#FFCF6B' },
    ];
    return (
      <g>
        {flowers.map((f, i) => (
          <g key={i} transform={`translate(${f.x},${f.y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 4} cy={Math.sin((a * Math.PI) / 180) * 4}
                rx="3.5" ry="2.5"
                transform={`rotate(${a})`}
                fill={f.c} />
            ))}
            <circle r="2.5" fill="white" />
          </g>
        ))}
      </g>
    );
  }

  if (hat === 'laurel') return (
    <g>
      {[[-1, 30, 55], [-1, 38, 44], [-1, 47, 38], [1, 90, 55], [1, 82, 44], [1, 73, 38]].map(([dir, x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="5"
          transform={`rotate(${dir * (i % 3 === 0 ? 30 : i % 3 === 1 ? 15 : 0)}, ${x}, ${y})`}
          fill="#5AAE68" opacity="0.9" />
      ))}
    </g>
  );

  if (hat === 'tiara') return (
    <g>
      <path d="M 38 52 L 42 38 L 50 48 L 60 34 L 70 48 L 78 38 L 82 52"
        stroke="#E0C000" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <circle cx="60" cy="33" r="4" fill="#FFD700" />
      <circle cx="42" cy="38" r="2.5" fill="#FFD700" />
      <circle cx="78" cy="38" r="2.5" fill="#FFD700" />
    </g>
  );

  if (hat === 'wizard') return (
    <g>
      <path d="M 60 10 L 42 54 L 78 54 Z" fill="#4B3F8A" />
      <ellipse cx="60" cy="54" rx="19" ry="5.5" fill="#6B5CB0" />
      {[{ x: 52, y: 32 }, { x: 70, y: 24 }, { x: 62, y: 44 }].map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r="2" fill="#FFD700" opacity="0.85" />
      ))}
    </g>
  );

  return null;
}

// ─── Cosmetic: Aura ───────────────────────────────────────────────────────────
function Aura({ aura, accent }: { aura: string; accent: string }) {
  if (aura === 'sparkles') {
    const pts = [0, 60, 120, 180, 240, 300].map((a, i) => ({
      x: 60 + Math.cos((a * Math.PI) / 180) * (52 + (i % 2) * 10),
      y: 90 + Math.sin((a * Math.PI) / 180) * (52 + (i % 2) * 10),
      delay: i * 0.35,
    }));
    return (
      <g>
        {pts.map((p, i) => (
          <motion.path key={i}
            d={`M ${p.x} ${p.y - 4} L ${p.x + 1} ${p.y - 1} L ${p.x + 4} ${p.y} L ${p.x + 1} ${p.y + 1} L ${p.x} ${p.y + 4} L ${p.x - 1} ${p.y + 1} L ${p.x - 4} ${p.y} L ${p.x - 1} ${p.y - 1} Z`}
            fill={accent}
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.4] }}
            transition={{ duration: 2.2, delay: p.delay, repeat: Infinity }}
            style={{ originX: `${p.x}px`, originY: `${p.y}px` }}
          />
        ))}
      </g>
    );
  }

  if (aura === 'bubbles') {
    return (
      <g>
        {[0, 1, 2, 3, 4].map((i) => {
          const startX = 38 + i * 11;
          return (
            <motion.circle key={i} cx={startX} r="5"
              fill="none" stroke={accent} strokeWidth="1.5" opacity="0.7"
              animate={{ cy: [115, 60], opacity: [0.7, 0] }}
              transition={{ duration: 2.5 + i * 0.4, delay: i * 0.5, repeat: Infinity, ease: 'easeOut' as const }}
            />
          );
        })}
      </g>
    );
  }

  if (aura === 'leaves') {
    return (
      <g>
        {[0, 1, 2, 3].map((i) => {
          const startX = 42 + i * 10;
          return (
            <motion.ellipse key={i} cx={startX} rx="5" ry="3"
              fill="#5AAE68" opacity="0.75"
              animate={{
                cy: [118, 55],
                cx: [startX, startX + (i % 2 === 0 ? 12 : -12)],
                rotate: [0, 180],
                opacity: [0.75, 0],
              }}
              transition={{ duration: 3 + i * 0.5, delay: i * 0.7, repeat: Infinity, ease: 'easeOut' as const }}
            />
          );
        })}
      </g>
    );
  }

  if (aura === 'fireflies') {
    return (
      <g>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2;
          const r = 58 + (i % 2) * 12;
          const cx = 60 + Math.cos(angle) * r;
          const cy = 90 + Math.sin(angle) * r;
          return (
            <motion.circle key={i} cx={cx} cy={cy} r="3.5"
              fill="#FFE066"
              animate={{
                opacity: [0, 0.9, 0],
                cx: [cx, cx + 10 * Math.cos(angle + 1), cx],
                cy: [cy, cy + 10 * Math.sin(angle + 1), cy],
              }}
              transition={{ duration: 2 + i * 0.3, delay: i * 0.4, repeat: Infinity }}
            />
          );
        })}
      </g>
    );
  }

  return null;
}

// ─── Cosmetic: Pattern ────────────────────────────────────────────────────────
function Pattern({ pattern }: { pattern: string }) {
  if (pattern === 'spots') return (
    <g opacity="0.35">
      <circle cx="50" cy="82" r="5" fill="white" />
      <circle cx="70" cy="90" r="4" fill="white" />
      <circle cx="54" cy="100" r="3.5" fill="white" />
      <circle cx="68" cy="78" r="3" fill="white" />
    </g>
  );

  if (pattern === 'stripes') return (
    <g opacity="0.25" strokeLinecap="round">
      <line x1="44" y1="73" x2="56" y2="110" stroke="white" strokeWidth="5" />
      <line x1="55" y1="70" x2="67" y2="107" stroke="white" strokeWidth="5" />
      <line x1="66" y1="73" x2="78" y2="110" stroke="white" strokeWidth="5" />
    </g>
  );

  if (pattern === 'swirl') return (
    <path
      d="M 60 90 Q 65 80 72 83 Q 79 86 76 95 Q 73 104 63 103 Q 53 102 50 92 Q 47 82 56 76"
      stroke="white" strokeWidth="2.5" fill="none" opacity="0.4" strokeLinecap="round"
    />
  );

  if (pattern === 'constellation') {
    const stars = [{ x: 50, y: 80 }, { x: 68, y: 76 }, { x: 74, y: 92 }, { x: 60, y: 102 }, { x: 46, y: 96 }];
    const lines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]];
    return (
      <g opacity="0.45">
        {lines.map(([a, b], i) => (
          <line key={i} x1={stars[a].x} y1={stars[a].y} x2={stars[b].x} y2={stars[b].y}
            stroke="white" strokeWidth="1" />
        ))}
        {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r="2.5" fill="white" />)}
      </g>
    );
  }

  return null;
}

// ─── Cosmetic: Accessory ──────────────────────────────────────────────────────
function Accessory({ accessory, accent }: { accessory: string; accent: string }) {
  if (accessory === 'scarf') return (
    <g>
      <path d="M 32 76 Q 60 84 88 76 Q 91 84 88 90 Q 60 99 32 90 Q 29 84 32 76 Z"
        fill={accent} opacity="0.88" />
      {/* Knot tail */}
      <rect x="25" y="82" width="9" height="14" rx="3" fill={accent} opacity="0.88" transform="rotate(-15, 29, 89)" />
    </g>
  );

  if (accessory === 'cape') return (
    <g>
      <path d="M 26 82 Q 14 112 22 132 Q 36 118 42 96 Z" fill={accent} opacity="0.82" />
      <path d="M 94 82 Q 106 112 98 132 Q 84 118 78 96 Z" fill={accent} opacity="0.82" />
    </g>
  );

  if (accessory === 'wand') return (
    <g>
      <line x1="88" y1="95" x2="108" y2="72" stroke="#7B5E2A" strokeWidth="3" strokeLinecap="round" />
      <path d="M 108 60 L 111 70 L 121 70 L 113 76 L 116 86 L 108 80 L 100 86 L 103 76 L 95 70 L 105 70 Z"
        fill="#FFD700" transform="scale(0.65) translate(58, 48)" />
    </g>
  );

  return null;
}

// ─── Level-based crystal facets (levels 3-4) ──────────────────────────────────
function CrystalFacets({ level, accent }: { level: number; accent: string }) {
  if (level < 3) return null;
  const opacity = level === 4 ? 0.55 : 0.35;
  return (
    <g opacity={opacity} stroke={accent} strokeWidth="1.2" fill="none">
      <line x1="60" y1="62" x2="48" y2="78" />
      <line x1="60" y1="62" x2="72" y2="78" />
      <line x1="48" y1="78" x2="72" y2="78" />
      {level === 4 && (
        <>
          <line x1="60" y1="62" x2="60" y2="82" />
          <line x1="44" y1="90" x2="55" y2="80" />
          <line x1="76" y1="90" x2="65" y2="80" />
          <polygon points="60,55 56,63 64,63" fill={accent} opacity="0.6" />
        </>
      )}
    </g>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export function Companion({ state, size = 'md', onClick }: Props) {
  const lvl = Math.min(Math.max(state.streakLevel, 0), 4);
  const { body, inner, accent, iris } = LEVEL[lvl];
  const px = SIZE_PX[size];
  const scale = px / 190;

  const { slots } = state;

  // Outer glow ring visible during breathing or at level 3-4
  const showOuterGlow = state.animation === 'breathing' || lvl >= 3;

  return (
    <div
      className="relative flex flex-col items-center select-none"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {/* Outer ambient glow */}
      <AnimatePresence>
        {showOuterGlow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: px * 1.5,
              height: px * 1.5,
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(circle, ${accent}55 0%, transparent 70%)`,
            }}
            animate={
              state.animation === 'breathing'
                ? { scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }
                : { scale: 1, opacity: 0.7 }
            }
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' as const }}
          />
        )}
      </AnimatePresence>

      <motion.div animate={BODY_ANIM[state.animation] ?? BODY_ANIM.idle}>
        <svg
          viewBox="0 0 120 150"
          width={px}
          height={px * (150 / 120)}
          overflow="visible"
        >
          <defs>
            {/* Goo filter — makes 3 circles merge into organic blob */}
            <filter id="goo" x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
              <feColorMatrix in="blur" type="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo" />
            </filter>

            {/* Inner highlight gradient */}
            <radialGradient id={`hi-${lvl}`} cx="38%" cy="30%" r="65%">
              <stop offset="0%" stopColor="white" stopOpacity={lvl >= 2 ? 0.55 : 0.3} />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>

            {/* Level-4 shimmer */}
            {lvl === 4 && (
              <radialGradient id="shimmer-4" cx="60%" cy="35%" r="50%">
                <stop offset="0%" stopColor="#FFF5A0" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#FFB300" stopOpacity="0" />
              </radialGradient>
            )}
          </defs>

          {/* ── Aura (behind body) ── */}
          <Aura aura={slots.aura} accent={accent} />

          {/* ── Cape (behind body) ── */}
          {slots.accessory === 'cape' && <Accessory accessory="cape" accent={accent} />}

          {/* ── Shadow ── */}
          <ellipse cx="60" cy="138" rx="26" ry="7" fill="#00000015" />

          {/* ── Body (goo blob) ── */}
          <g filter="url(#goo)">
            <circle cx="60" cy="92" r="37" fill={body} />
            <circle cx="38" cy="60" r="16" fill={body} />
            <circle cx="82" cy="60" r="16" fill={body} />
            {/* Inner highlight baked into blob */}
            <circle cx="50" cy="78" r="22" fill={inner} opacity="0.5" />
          </g>

          {/* ── Level-4 shimmer overlay ── */}
          {lvl === 4 && <circle cx="60" cy="88" r="37" fill="url(#shimmer-4)" />}

          {/* ── Crystal facets (level 3-4) ── */}
          <CrystalFacets level={lvl} accent={accent} />

          {/* ── Body pattern ── */}
          <Pattern pattern={slots.pattern} />

          {/* ── Cheeks ── */}
          <ellipse cx="39" cy="94" rx="9" ry="6" fill={accent} opacity="0.3" />
          <ellipse cx="81" cy="94" rx="9" ry="6" fill={accent} opacity="0.3" />

          {/* ── Eyes ── */}
          <Eye cx={47} cy={82} mood={state.mood} iris={iris} size={scale > 0.7 ? 1 : 0.85} />
          <Eye cx={73} cy={82} mood={state.mood} iris={iris} size={scale > 0.7 ? 1 : 0.85} />

          {/* ── Mouth ── */}
          <Mouth mood={state.mood} />

          {/* ── Hat ── */}
          <Hat hat={slots.hat} accent={accent} />

          {/* ── Scarf / Wand ── */}
          {slots.accessory !== 'cape' && <Accessory accessory={slots.accessory} accent={accent} />}

          {/* ── Level-0 ear dots (just a tiny detail so it doesn't look too bare) ── */}
          {lvl <= 1 && (
            <>
              <circle cx="38" cy="52" r="3" fill={accent} opacity="0.5" />
              <circle cx="82" cy="52" r="3" fill={accent} opacity="0.5" />
            </>
          )}

          {/* ── Sleeping z's ── */}
          <AnimatePresence>
            {state.animation === 'sleeping' && (
              <motion.text x="90" y="50" fontSize="14" fontWeight="bold"
                fill={accent} opacity="0"
                animate={{ opacity: [0, 1, 1, 0], y: [50, 35] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                z
              </motion.text>
            )}
          </AnimatePresence>
        </svg>
      </motion.div>

      {/* Companion name */}
      {state.name ? (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm font-semibold tracking-wide"
          style={{ color: accent }}
        >
          {state.name}
        </motion.p>
      ) : onClick ? (
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-1 text-xs text-gray-400"
        >
          Tap to name me
        </motion.p>
      ) : null}
    </div>
  );
}
