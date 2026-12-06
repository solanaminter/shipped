/**
 * Shipped — weekly stats engine for the share card + stats screen.
 * Pure TypeScript, unit-tested.
 */
import { DayRecord, isCompleteDay } from './streaks';

export interface WeekStats {
  /** Monday YYYY-MM-DD of the week */
  weekStart: string;
  tasksDone: number;
  focusMin: number;
  focusHours: string;
  plans: number;
  completeDays: number;
  avgRating: number | null;
  bestDay: string | null;
  completionRate: number; // 0-100
  /** Copy-ready share text (growth loop) */
  shareText: string;
}

export function weekRange(today: string): string[] {
  const d = new Date(`${today}T12:00:00`);
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - dow);
  const out: string[] = new Array(7);
  for (let i = 0; i < 7; i++) {
    out[i] = d.toISOString().slice(0, 10);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function summarizeWeek(records: DayRecord[], today: string): WeekStats {
  const days = weekRange(today);
  const weekStart = days[0];
  const weekEnd = days[6];
  const byDate = new Map<string, DayRecord>();
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (r.date >= weekStart && r.date <= weekEnd) {
      byDate.set(r.date, r);
    }
  }
  let tasksDone = 0;
  let focusMin = 0;
  let plans = 0;
  let completeDays = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  let bestDay: string | null = null;
  let bestScore = -1;

  for (const d of days) {
    const r = byDate.get(d);
    if (!r) continue;
    tasksDone += r.tasksDone;
    focusMin += r.focusMin;
    if (r.planned) plans += 1;
    if (isCompleteDay(r)) completeDays += 1;
    if (typeof r.rating === 'number') {
      ratingSum += r.rating;
      ratingCount += 1;
    }
    const score = r.tasksDone * 10 + r.focusMin;
    if (score > bestScore && (r.tasksDone > 0 || r.focusMin > 0)) {
      bestScore = score;
      bestDay = d;
    }
  }

  const avgRating = ratingCount > 0 ? Math.round((ratingSum / ratingCount) * 10) / 10 : null;
  const completionRate = Math.round((completeDays / 7) * 100);
  const focusHours = `${Math.floor(focusMin / 60)}h ${focusMin % 60}m`;

  const shareText =
    `I shipped ${tasksDone} task${tasksDone === 1 ? '' : 's'} and focused ${focusHours} this week with Shipped 🚀\n` +
    `${completeDays}/7 days in the ritual. Can you beat my streak?`;

  return {
    weekStart: days[0],
    tasksDone,
    focusMin,
    focusHours,
    plans,
    completeDays,
    avgRating,
    bestDay,
    completionRate,
    shareText,
  };
}
