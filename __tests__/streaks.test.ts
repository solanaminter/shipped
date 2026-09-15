import {
  currentStreak,
  longestStreak,
  isCompleteDay,
  streakMilestone,
  DayRecord,
} from '../src/engine/streaks';

const rec = (date: string, over: Partial<DayRecord> = {}): DayRecord => ({
  date,
  planned: true,
  focusMin: 25,
  tasksDone: 2,
  ...over,
});

describe('isCompleteDay', () => {
  it('requires a plan plus real progress', () => {
    expect(isCompleteDay(rec('2026-09-14'))).toBe(true);
    expect(isCompleteDay(rec('2026-09-14', { planned: false }))).toBe(false);
    expect(isCompleteDay(rec('2026-09-14', { tasksDone: 0, focusMin: 0 }))).toBe(false);
    expect(isCompleteDay(rec('2026-09-14', { tasksDone: 0, focusMin: 10 }))).toBe(true);
    expect(isCompleteDay(rec('2026-09-14', { tasksDone: 0, focusMin: 9 }))).toBe(false);
  });
});

describe('currentStreak', () => {
  it('counts consecutive complete days ending today', () => {
    const records = [rec('2026-09-12'), rec('2026-09-13'), rec('2026-09-14')];
    expect(currentStreak(records, '2026-09-14')).toBe(3);
  });

  it('keeps the streak alive when today is not complete yet', () => {
    const records = [rec('2026-09-12'), rec('2026-09-13')];
    expect(currentStreak(records, '2026-09-14')).toBe(2);
  });

  it('breaks the streak after a missed day', () => {
    const records = [rec('2026-09-10'), rec('2026-09-11'), rec('2026-09-13'), rec('2026-09-14')];
    expect(currentStreak(records, '2026-09-14')).toBe(2);
  });

  it('returns 0 with no history', () => {
    expect(currentStreak([], '2026-09-14')).toBe(0);
  });

  it('ignores incomplete days in the middle', () => {
    const records = [
      rec('2026-09-13'),
      rec('2026-09-12', { planned: false, tasksDone: 0, focusMin: 0 }),
    ];
    expect(currentStreak(records, '2026-09-14')).toBe(1);
  });
});

describe('longestStreak', () => {
  it('finds the longest run across gaps', () => {
    const records = [
      rec('2026-09-01'),
      rec('2026-09-02'),
      rec('2026-09-03'),
      rec('2026-09-10'),
      rec('2026-09-11'),
    ];
    expect(longestStreak(records)).toBe(3);
  });

  it('returns 0 for empty history', () => {
    expect(longestStreak([])).toBe(0);
  });
});

describe('streakMilestone', () => {
  it('fires on milestone days only', () => {
    expect(streakMilestone(7)).toContain('7-day');
    expect(streakMilestone(6)).toBeNull();
    expect(streakMilestone(30)).toContain('30-day');
  });
});
