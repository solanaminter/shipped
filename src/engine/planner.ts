/**
 * Shipped — Day planning engine.
 *
 * Pure TypeScript: no React Native imports, fully unit-tested.
 * Turns a task list into a time-blocked day tuned to the user's energy curve.
 */

export type Priority = 'high' | 'medium' | 'low';
export type Energy = 'high' | 'medium' | 'low';

export interface TaskInput {
  id: string;
  title: string;
  priority: Priority;
  energy: Energy;
  /** Estimated minutes to complete. Clamped to [5, 480]. */
  estimateMin: number;
  /** Due date as YYYY-MM-DD. Optional. */
  dueDate?: string;
  done?: boolean;
}

export type BlockKind = 'ritual' | 'focus' | 'break' | 'meal' | 'buffer' | 'review';

export interface PlanBlock {
  id: string;
  kind: BlockKind;
  title: string;
  taskId?: string;
  /** "HH:MM" 24h */
  start: string;
  /** "HH:MM" 24h */
  end: string;
  minutes: number;
}

export interface DayPlan {
  /** YYYY-MM-DD */
  date: string;
  blocks: PlanBlock[];
  unscheduled: TaskInput[];
  /** 0-100 quality score: share of weighted task minutes that got scheduled */
  score: number;
  /** Human-readable rationale shown under the plan */
  summary: string;
}

export interface PlanOptions {
  /** Day start hour (24h). Default 9 */
  dayStartHour?: number;
  /** Day end hour (24h). Default 18 */
  dayEndHour?: number;
  /** Max minutes per focus block. Default 50 */
  focusBlockMin?: number;
  /** Break minutes between focus blocks. Default 10 */
  breakMin?: number;
}

const PRIORITY_W: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

function clampEstimate(m: number): number {
  if (!Number.isFinite(m)) return 30;
  return Math.max(5, Math.min(480, Math.round(m)));
}

/** Days from `today` (YYYY-MM-DD) to `due` (YYYY-MM-DD). Negative = overdue. */
export function daysUntil(today: string, due?: string): number | null {
  if (!due) return null;
  const t = new Date(`${today}T12:00:00`);
  const d = new Date(`${due}T12:00:00`);
  return Math.round((d.getTime() - t.getTime()) / 86400000);
}

function urgencyMultiplier(today: string, due?: string): number {
  const n = daysUntil(today, due);
  if (n === null) return 1;
  if (n <= 0) return 3; // overdue or due today
  if (n === 1) return 2;
  if (n <= 7) return 1.4;
  return 1;
}

export interface ScoredTask extends TaskInput {
  estimateMin: number;
  score: number;
}

/** Rank tasks by priority x urgency x energy-fit. Deterministic. */
export function scoreTasks(tasks: TaskInput[], today: string): ScoredTask[] {
  return tasks
    .filter((t) => !t.done)
    .map((t) => {
      const estimateMin = clampEstimate(t.estimateMin);
      const score =
        PRIORITY_W[t.priority] * urgencyMultiplier(today, t.dueDate) * estimateMin;
      return { ...t, estimateMin, score };
    })
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function toHHMM(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

let blockSeq = 0;
function blockId(): string {
  blockSeq += 1;
  return `b${blockSeq}`;
}

/**
 * Build a time-blocked day.
 *
 * Strategy (the "AI" in the demo):
 *  1. Rank tasks by priority x urgency (scoreTasks).
 *  2. High-energy tasks land in the morning peak window (first ~3h); low-energy
 *     admin slides to the afternoon dip.
 *  3. Greedy-pack tasks into focus blocks (<= focusBlockMin) with breaks.
 *  4. Long tasks split across blocks; anything that doesn't fit is reported
 *     as unscheduled instead of silently dropped.
 */
export function planDay(
  tasks: TaskInput[],
  today: string,
  options: PlanOptions = {},
): DayPlan {
  const dayStartHour = options.dayStartHour ?? 9;
  const dayEndHour = options.dayEndHour ?? 18;
  const focusBlockMin = options.focusBlockMin ?? 50;
  const breakMin = options.breakMin ?? 10;

  const blocks: PlanBlock[] = [];
  const unscheduled: TaskInput[] = [];
  const ranked = scoreTasks(tasks, today);

  let cursor = dayStartHour * 60;

  const push = (kind: BlockKind, title: string, minutes: number, taskId?: string) => {
    if (minutes <= 0) return;
    blocks.push({
      id: blockId(),
      kind,
      title,
      taskId,
      start: toHHMM(cursor),
      end: toHHMM(cursor + minutes),
      minutes,
    });
    cursor += minutes;
  };

  const dayEnd = dayEndHour * 60;
  const lunchStart = 12 * 60 + 30;
  const lunchEnd = 13 * 60 + 30;
  const morningPeakEnd = dayStartHour * 60 + 180;

  // Morning ritual anchors the day.
  push('ritual', 'Morning ritual — pick your top 3', 5);

  // Split ranked tasks: high-energy first pass (morning peak), rest after.
  const highEnergy = ranked.filter((t) => t.energy === 'high');
  const rest = ranked.filter((t) => t.energy !== 'high');

  const scheduleTask = (t: ScoredTask): void => {
    let remaining = t.estimateMin;
    let firstPlacement = true;
    while (remaining > 0) {
      // Respect the lunch window.
      if (cursor >= lunchStart && cursor < lunchEnd) {
        push('meal', 'Lunch — step away from the screen', lunchEnd - cursor);
        continue;
      }
      if (cursor >= dayEnd - 15) {
        // Not enough room left for anything meaningful.
        if (firstPlacement) unscheduled.push(t);
        return;
      }
      let chunk = Math.min(remaining, focusBlockMin, dayEnd - 15 - cursor);
      // Never schedule through lunch — cap the chunk at its start.
      if (cursor < lunchStart && cursor + chunk > lunchStart) {
        chunk = lunchStart - cursor;
      }
      if (chunk < 15) {
        // A task's natural tail (< 15m) is still scheduled — only true
        // slivers (capped by lunch or day-end) are skipped.
        const naturalTail =
          chunk === remaining &&
          cursor + remaining <= dayEnd - 15 &&
          !(cursor < lunchStart && cursor + remaining > lunchStart);
        if (!naturalTail) {
          // Sliver of time before lunch: take lunch early instead.
          if (cursor < lunchStart) {
            push('meal', 'Lunch — step away from the screen', lunchEnd - cursor);
            continue;
          }
          if (firstPlacement) unscheduled.push(t);
          return;
        }
      }
      push('focus', t.title, chunk, t.id);
      remaining -= chunk;
      firstPlacement = false;
      if (remaining > 0 && cursor < dayEnd - 15) {
        const gap = Math.min(breakMin, dayEnd - 15 - cursor);
        if (gap >= 5) push('break', 'Break — move, hydrate', gap);
      }
    }
  };

  // Pass 1: high-energy tasks inside the morning peak when possible.
  for (const t of highEnergy) {
    if (cursor < morningPeakEnd) scheduleTask(t);
    else rest.unshift(t);
  }
  // Pass 2: everything else in ranked order.
  const seen = new Set(blocks.map((b) => b.taskId).filter(Boolean));
  for (const t of rest) {
    if (seen.has(t.id)) continue;
    scheduleTask(t);
  }

  // Anything ranked but never placed is unscheduled.
  const placedIds = new Set(blocks.map((b) => b.taskId).filter(Boolean) as string[]);
  for (const t of ranked) {
    if (!placedIds.has(t.id) && !unscheduled.some((u) => u.id === t.id)) {
      unscheduled.push(t);
    }
  }

  // Evening review closes the day if there is room.
  if (dayEnd - cursor >= 20) {
    push('buffer', 'Buffer — catch up & inbox zero', Math.min(15, dayEnd - 15 - cursor));
    push('review', 'Evening review — rate your day', 15);
  }

  // Quality score: weighted share of task-minutes scheduled.
  const totalWeight = ranked.reduce((s, t) => s + t.score, 0);
  const scheduledWeight = ranked
    .filter((t) => placedIds.has(t.id))
    .reduce((s, t) => s + t.score, 0);
  const score = totalWeight === 0 ? 100 : Math.round((scheduledWeight / totalWeight) * 100);

  const focusMin = blocks
    .filter((b) => b.kind === 'focus')
    .reduce((s, b) => s + b.minutes, 0);
  const taskCount = placedIds.size;
  const deepWorkFirst = highEnergy.length > 0 && placedIds.size > 0;
  const summary =
    ranked.length === 0
      ? 'Add tasks to generate your first AI plan.'
      : `${taskCount} task${taskCount === 1 ? '' : 's'} · ${Math.floor(focusMin / 60)}h ${focusMin % 60}m of focused work` +
        (deepWorkFirst ? ' · deep work first, admin after lunch' : '') +
        (unscheduled.length > 0
          ? ` · ${unscheduled.length} couldn't fit — try Pro re-plans`
          : ' · everything fits. Ship it.');

  return { date: today, blocks, unscheduled, score, summary };
}

/** Free-tier guard: how many AI plans may be generated today. */
export const FREE_PLANS_PER_DAY = 1;
/** Free-tier guard: max active (not done) tasks. */
export const FREE_TASK_LIMIT = 8;

export function canGeneratePlan(plansToday: number, isPro: boolean): boolean {
  return isPro || plansToday < FREE_PLANS_PER_DAY;
}

export function canAddTask(activeCount: number, isPro: boolean): boolean {
  return isPro || activeCount < FREE_TASK_LIMIT;
}
