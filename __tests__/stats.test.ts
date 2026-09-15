import { summarizeWeek, weekRange } from '../src/engine/stats';
import { DayRecord } from '../src/engine/streaks';

const rec = (date: string, over: Partial<DayRecord> = {}): DayRecord => ({
  date,
  planned: true,
  focusMin: 25,
  tasksDone: 2,
  ...over,
});

describe('weekRange', () => {
  it('returns Mon-Sun containing the date', () => {
    // 2026-09-14 is a Monday
    const days = weekRange('2026-09-16');
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-09-14');
    expect(days[6]).toBe('2026-09-20');
  });
});

describe('summarizeWeek', () => {
  it('aggregates a week and builds share copy', () => {
    const records = [
      rec('2026-09-14', { tasksDone: 3, focusMin: 50, rating: 5 }),
      rec('2026-09-15', { tasksDone: 1, focusMin: 25, rating: 4 }),
      rec('2026-09-16', { planned: false, tasksDone: 0, focusMin: 0 }),
      rec('2026-09-21', { tasksDone: 9, focusMin: 90 }), // next week: excluded
    ];
    const s = summarizeWeek(records, '2026-09-16');
    expect(s.weekStart).toBe('2026-09-14');
    expect(s.tasksDone).toBe(4);
    expect(s.focusMin).toBe(75);
    expect(s.focusHours).toBe('1h 15m');
    expect(s.plans).toBe(2);
    expect(s.completeDays).toBe(2);
    expect(s.avgRating).toBe(4.5);
    expect(s.bestDay).toBe('2026-09-14');
    expect(s.completionRate).toBe(Math.round((2 / 7) * 100));
    expect(s.shareText).toContain('4 tasks');
    expect(s.shareText).toContain('Shipped');
  });

  it('handles an empty week without NaN', () => {
    const s = summarizeWeek([], '2026-09-16');
    expect(s.tasksDone).toBe(0);
    expect(s.avgRating).toBeNull();
    expect(s.bestDay).toBeNull();
    expect(s.completionRate).toBe(0);
    expect(s.shareText).toContain('0 tasks');
  });
});
