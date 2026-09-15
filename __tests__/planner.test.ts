import {
  planDay,
  scoreTasks,
  daysUntil,
  canGeneratePlan,
  canAddTask,
  FREE_PLANS_PER_DAY,
  FREE_TASK_LIMIT,
  TaskInput,
} from '../src/engine/planner';

const TODAY = '2026-09-14';

function task(over: Partial<TaskInput> & { id: string; title: string }): TaskInput {
  return {
    priority: 'medium',
    energy: 'medium',
    estimateMin: 30,
    ...over,
  };
}

describe('scoreTasks', () => {
  it('ranks high priority + due today above low priority without deadline', () => {
    const ranked = scoreTasks(
      [
        task({ id: 'a', title: 'low', priority: 'low' }),
        task({ id: 'b', title: 'high', priority: 'high', dueDate: TODAY }),
      ],
      TODAY,
    );
    expect(ranked[0].id).toBe('b');
    expect(ranked[1].id).toBe('a');
  });

  it('excludes completed tasks', () => {
    const ranked = scoreTasks([task({ id: 'a', title: 'done', done: true })], TODAY);
    expect(ranked).toHaveLength(0);
  });

  it('clamps absurd estimates', () => {
    const ranked = scoreTasks([task({ id: 'a', title: 'x', estimateMin: 9999 })], TODAY);
    expect(ranked[0].estimateMin).toBe(480);
  });

  it('is deterministic for ties', () => {
    const mk = () => [task({ id: 'a', title: 'b' }), task({ id: 'b', title: 'a' })];
    const r1 = scoreTasks(mk(), TODAY).map((t) => t.id);
    const r2 = scoreTasks(mk(), TODAY).map((t) => t.id);
    expect(r1).toEqual(r2);
  });
});

describe('daysUntil', () => {
  it('handles today, tomorrow, overdue, and missing', () => {
    expect(daysUntil(TODAY, TODAY)).toBe(0);
    expect(daysUntil(TODAY, '2026-09-15')).toBe(1);
    expect(daysUntil(TODAY, '2026-09-10')).toBe(-4);
    expect(daysUntil(TODAY, undefined)).toBeNull();
  });
});

describe('planDay', () => {
  it('produces a ritual block, focus blocks, breaks, lunch, and review', () => {
    const plan = planDay(
      [
        task({ id: 'a', title: 'Deep work report', priority: 'high', energy: 'high', estimateMin: 200 }),
        task({ id: 'b', title: 'Inbox zero', priority: 'low', energy: 'low', estimateMin: 90 }),
      ],
      TODAY,
    );
    const kinds = plan.blocks.map((b) => b.kind);
    expect(kinds[0]).toBe('ritual');
    expect(kinds).toContain('focus');
    expect(kinds).toContain('break');
    expect(kinds).toContain('meal');
    expect(kinds).toContain('review');
    // Deep work scheduled before lunch admin
    const deep = plan.blocks.findIndex((b) => b.taskId === 'a');
    const admin = plan.blocks.findIndex((b) => b.taskId === 'b');
    expect(deep).toBeLessThan(admin);
    // Blocks are contiguous and ordered
    for (let i = 1; i < plan.blocks.length; i++) {
      expect(plan.blocks[i].start).toBe(plan.blocks[i - 1].end);
    }
  });

  it('splits long tasks across focus blocks', () => {
    const plan = planDay(
      [task({ id: 'a', title: 'Marathon', priority: 'high', energy: 'high', estimateMin: 200 })],
      TODAY,
      { focusBlockMin: 50, breakMin: 10 },
    );
    const focusBlocks = plan.blocks.filter((b) => b.taskId === 'a');
    expect(focusBlocks.length).toBeGreaterThan(1);
    expect(focusBlocks.every((b) => b.minutes <= 50)).toBe(true);
    const total = focusBlocks.reduce((s, b) => s + b.minutes, 0);
    expect(total).toBe(200);
  });

  it('reports overflow as unscheduled instead of dropping silently', () => {
    const many = Array.from({ length: 20 }, (_, i) =>
      task({ id: `t${i}`, title: `Task ${i}`, priority: 'high', estimateMin: 120 }),
    );
    const plan = planDay(many, TODAY, { dayStartHour: 9, dayEndHour: 12 });
    expect(plan.unscheduled.length).toBeGreaterThan(0);
    expect(plan.score).toBeLessThan(100);
    expect(plan.summary).toContain("couldn't fit");
  });

  it('handles an empty task list gracefully', () => {
    const plan = planDay([], TODAY);
    expect(plan.blocks.length).toBeGreaterThan(0);
    expect(plan.score).toBe(100);
    expect(plan.summary).toContain('Add tasks');
  });

  it('never schedules past the day end', () => {
    const plan = planDay(
      [task({ id: 'a', title: 'Big', estimateMin: 480 })],
      TODAY,
      { dayStartHour: 9, dayEndHour: 17 },
    );
    for (const b of plan.blocks) {
      expect(b.end <= '17:00').toBe(true);
    }
  });

  it('never silently drops a task tail — small remainders still get scheduled', () => {
    // 60m task starting at noon: chunk capped at lunch, tail scheduled after.
    const plan = planDay(
      [task({ id: 'g', title: 'Gym', priority: 'medium', energy: 'high', estimateMin: 60 })],
      TODAY,
      { dayStartHour: 12 },
    );
    const focusMin = plan.blocks
      .filter((b) => b.taskId === 'g')
      .reduce((sum, b) => sum + b.minutes, 0);
    expect(focusMin).toBe(60);
    expect(plan.unscheduled).toHaveLength(0);
    // Lunch is still respected, not scheduled through.
    const kinds = plan.blocks.map((b) => b.kind);
    expect(kinds).toContain('meal');
  });
});

describe('free-tier guards', () => {
  it('limits free plans to FREE_PLANS_PER_DAY, pro is unlimited', () => {
    expect(canGeneratePlan(0, false)).toBe(true);
    expect(canGeneratePlan(FREE_PLANS_PER_DAY, false)).toBe(false);
    expect(canGeneratePlan(99, true)).toBe(true);
  });

  it('limits free tasks to FREE_TASK_LIMIT, pro is unlimited', () => {
    expect(canAddTask(FREE_TASK_LIMIT - 1, false)).toBe(true);
    expect(canAddTask(FREE_TASK_LIMIT, false)).toBe(false);
    expect(canAddTask(500, true)).toBe(true);
  });
});
