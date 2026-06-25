import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { UserProgress, MoodValue } from '../../types';
import { formatDate } from '../../utils';

interface Props {
  progress: UserProgress;
}

const MOOD_SCORE: Record<MoodValue, number> = { anxious: 1, neutral: 2, calm: 3 };
const MOOD_LABEL: Record<number, string> = { 1: 'Anxious', 2: 'Neutral', 3: 'Calm' };

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function ProgressPanel({ progress }: Props) {
  const days = getLast7Days();

  const chartData = days.map((date) => {
    const entry = progress.moodEntries.find((e) => e.date === date);
    return {
      date: formatDate(date),
      score: entry ? MOOD_SCORE[entry.mood] : null,
    };
  });

  const sessionsThisWeek = progress.sessionLog.filter((s) => days.includes(s.date)).length;
  const completedSessions = progress.sessionLog.filter((s) => s.completed).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Streak + stats row */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Streak" value={`${progress.currentStreak}d`} sub="current" color="#F4A261" />
        <StatCard label="Sessions" value={String(sessionsThisWeek)} sub="this week" color="#6BB8D4" />
        <StatCard label="Total" value={String(completedSessions)} sub="completed" color="#6AAF74" />
      </div>

      {/* Mood trend chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Mood Trend — Last 7 Days
        </p>
        <ResponsiveContainer width="100%" height={140}>
          <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => v.split(',')[0]}
            />
            <YAxis
              domain={[1, 3]}
              ticks={[1, 2, 3]}
              tickFormatter={(v) => MOOD_LABEL[v] ?? ''}
              tick={{ fontSize: 10, fill: '#9CA3AF' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              formatter={(v) => [MOOD_LABEL[v as number] ?? '', 'Mood']}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="#818CF8"
              strokeWidth={2.5}
              dot={{ fill: '#818CF8', r: 4 }}
              connectNulls={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent session log */}
      {progress.sessionLog.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Recent Sessions
          </p>
          <div className="flex flex-col gap-2">
            {[...progress.sessionLog]
              .reverse()
              .slice(0, 5)
              .map((log) => (
                <div key={log.id} className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">{formatDate(log.date)}</span>
                  <span className="text-gray-400">{log.duration} min</span>
                  <span>{log.completed ? '✅' : '⏸️'}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex flex-col items-center">
      <span className="text-xl font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-xs font-semibold text-gray-600">{label}</span>
      <span className="text-[10px] text-gray-400">{sub}</span>
    </div>
  );
}
