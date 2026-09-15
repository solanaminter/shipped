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

function prevDay(ymd: string): string {
  const d = new Date(`${ymd}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Current streak ending today (or yesterday if today isn't complete yet —
 * the streak is still alive until the day ends).
 */
export function currentStreak(records: DayRecord[], today: string): number {
  const byDate = new Map(records.map((r) => [r.date, r]));
  let streak = 0;
  let day = today;
  // If today isn't complete yet, start counting from yesterday — the streak
  // isn't broken until the day ends without a complete ritual.
  const todayRec = byDate.get(today);
  if (!todayRec || !isCompleteDay(todayRec)) {
    day = prevDay(today);
  }
  while (true) {
    const rec = byDate.get(day);
    if (rec && isCompleteDay(rec)) {
      streak += 1;
      day = prevDay(day);
    } else {
      break;
    }
  }
  return streak;
}

export function longestStreak(records: DayRecord[]): number {
  const dates = [...new Set(records.filter(isCompleteDay).map((r) => r.date))].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    if (prev !== null && daysBetween(prev, d) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

function daysBetween(a: string, b: string): number {
  const da = new Date(`${a}T12:00:00`).getTime();
  const db = new Date(`${b}T12:00:00`).getTime();
  return Math.round((db - da) / 86400000);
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
