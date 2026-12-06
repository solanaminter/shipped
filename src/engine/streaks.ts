/**
 * Shipped — streak engine. Pure TypeScript, unit-tested.
 *
 * A day counts toward the streak when the user did the daily ritual:
 * generated a plan AND (completed >= 1 task OR focused >= 10 minutes).
 */

export interface DayRecord {
  /** YYYY-MM-DD */
  date: string;
  planned: boolean;
  focusMin: number;
  tasksDone: number;
  /** 1-5 evening rating, optional */
  rating?: number;
}

export function isCompleteDay(r: DayRecord): boolean {
  return r.planned && (r.tasksDone >= 1 || r.focusMin >= 10);
}

const MS_PER_DAY = 86400000;

function parseEpochDay(ymd: string): number {
  if (ymd.length === 10 && ymd.charCodeAt(4) === 45 && ymd.charCodeAt(7) === 45) {
    const y =
      (ymd.charCodeAt(0) - 48) * 1000 +
      (ymd.charCodeAt(1) - 48) * 100 +
      (ymd.charCodeAt(2) - 48) * 10 +
      (ymd.charCodeAt(3) - 48);
    const m = (ymd.charCodeAt(5) - 48) * 10 + (ymd.charCodeAt(6) - 48);
    const d = (ymd.charCodeAt(8) - 48) * 10 + (ymd.charCodeAt(9) - 48);
    if (y >= 0 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return Date.UTC(y, m - 1, d) / MS_PER_DAY;
    }
  }
  return Math.round(new Date(`${ymd}T12:00:00`).getTime() / MS_PER_DAY);
}

/**
 * Current streak ending today (or yesterday if today isn't complete yet —
 * the streak is still alive until the day ends).
 */
export function currentStreak(records: DayRecord[], today: string): number {
  const completeByDay = new Map<number, boolean>();
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    completeByDay.set(parseEpochDay(r.date), isCompleteDay(r));
  }
  let day = parseEpochDay(today);
  // If today isn't complete yet, start counting from yesterday — the streak
  // isn't broken until the day ends without a complete ritual.
  if (!completeByDay.get(day)) {
    day -= 1;
  }
  let streak = 0;
  while (completeByDay.get(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

export function longestStreak(records: DayRecord[]): number {
  const daySet = new Set<number>();
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (isCompleteDay(r)) daySet.add(parseEpochDay(r.date));
  }
  if (daySet.size === 0) return 0;
  const days = Array.from(daySet).sort((a, b) => a - b);
  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (days[i] - days[i - 1] === 1) {
      run += 1;
      if (run > best) best = run;
    } else {
      run = 1;
    }
  }
  return best;
}

/** Milestones that trigger celebratory push copy. */
export function streakMilestone(streak: number): string | null {
  if (streak === 3) return '3-day streak — the habit is forming 🔥';
  if (streak === 7) return '7-day streak — a full week of shipping 🚀';
  if (streak === 14) return '14-day streak — unstoppable ⚡';
  if (streak === 30) return '30-day streak — legendary 🏆';
  if (streak === 100) return '100-day streak — mythical 💯';
  return null;
}
