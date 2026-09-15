/**
 * Shipped — sample data so the app (and demo screenshots) feel alive
 * on first launch. Used by the "Load sample day" button and onboarding.
 */
import { TaskInput } from '../engine/planner';

export const SAMPLE_TASKS: TaskInput[] = [
  { id: 'seed-1', title: 'Finish Shipaton demo script', priority: 'high', energy: 'high', estimateMin: 90, dueDate: '2026-09-30' },
  { id: 'seed-2', title: 'Review pull requests', priority: 'high', energy: 'medium', estimateMin: 45 },
  { id: 'seed-3', title: 'Gym — push day', priority: 'medium', energy: 'high', estimateMin: 60 },
  { id: 'seed-4', title: 'Inbox zero', priority: 'medium', energy: 'low', estimateMin: 25 },
  { id: 'seed-5', title: 'Plan weekend trip', priority: 'low', energy: 'low', estimateMin: 20 },
  { id: 'seed-6', title: 'Read 20 pages', priority: 'low', energy: 'low', estimateMin: 30 },
];

export const SAMPLE_INTENTIONS = [
  'Ship the demo script',
  'Move my body',
  'Inbox zero by lunch',
];

/** A week of history that makes the streak + share card demo beautifully. */
export function sampleHistory(today: string) {
  const out: Record<string, { planned: boolean; focusMin: number; tasksDone: number; rating?: number }> = {};
  const d = new Date(`${today}T12:00:00`);
  const seed: Array<[number, number, number, number?]> = [
    // [daysAgo, tasksDone, focusMin, rating]
    [6, 4, 95, 5],
    [5, 3, 60, 4],
    [4, 5, 110, 5],
    [3, 2, 40, 3],
    [2, 4, 75, 4],
    [1, 3, 55, 5],
  ];
  for (const [ago, tasksDone, focusMin, rating] of seed) {
    const dt = new Date(d);
    dt.setDate(dt.getDate() - ago);
    const key = dt.toISOString().slice(0, 10);
    out[key] = { planned: true, focusMin, tasksDone, rating };
  }
  return out;
}
