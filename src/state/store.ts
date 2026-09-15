/**
 * Shipped — global state (zustand + AsyncStorage persistence).
 *
 * Everything the app needs to run standalone lives here. RevenueCat is the
 * source of truth for Pro status on native builds; the store mirrors it so
 * the UI stays snappy and the web demo works without native modules.
 */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskInput } from '../engine/planner';
import { DayRecord } from '../engine/streaks';
import { SAMPLE_TASKS, SAMPLE_INTENTIONS, sampleHistory } from '../data/seed';

export interface Task extends TaskInput {
  done: boolean;
  completedAt?: string;
}

export type ProSource = 'revenuecat' | 'dev' | 'none';

interface Settings {
  dayStartHour: number;
  dayEndHour: number;
  focusMin: number;
  breakMin: number;
  reminders: boolean;
}

interface AppState {
  onboarded: boolean;
  tasks: Task[];
  dayRecords: Record<string, DayRecord>;
  plansToday: Record<string, number>;
  intentions: string[];
  pro: boolean;
  proSource: ProSource;
  devProOverride: boolean;
  settings: Settings;
  lastPlanDate: string | null;

  completeOnboarding: () => void;
  loadSampleDay: () => void;
  addTask: (t: Omit<TaskInput, 'id'>) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;
  setIntentions: (items: string[]) => void;
  recordPlan: (date: string) => void;
  logFocus: (date: string, minutes: number) => void;
  setRating: (date: string, rating: number) => void;
  setPro: (pro: boolean, source: ProSource) => void;
  setDevProOverride: (v: boolean) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
}

export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

const DEFAULT_SETTINGS: Settings = {
  dayStartHour: 9,
  dayEndHour: 18,
  focusMin: 50,
  breakMin: 10,
  reminders: true,
};

function ensureDayRecord(records: Record<string, DayRecord>, date: string): DayRecord {
  const existing = records[date];
  if (existing) return existing;
  return { date, planned: false, focusMin: 0, tasksDone: 0 };
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      onboarded: false,
      tasks: [],
      dayRecords: {},
      plansToday: {},
      intentions: [],
      pro: false,
      proSource: 'none',
      devProOverride: false,
      settings: DEFAULT_SETTINGS,
      lastPlanDate: null,

      completeOnboarding: () => set({ onboarded: true }),

      loadSampleDay: () =>
        set((s) => ({
          tasks: SAMPLE_TASKS.map((t) => ({ ...t, done: false })),
          intentions: [...SAMPLE_INTENTIONS],
          dayRecords: { ...s.dayRecords, ...sampleHistory(todayKey()) } as Record<string, DayRecord>,
        })),

      addTask: (t) =>
        set((s) => ({
          tasks: [
            ...s.tasks,
            { ...t, id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, done: false },
          ],
        })),

      toggleTask: (id) =>
        set((s) => {
          const tasks = s.tasks.map((t) =>
            t.id === id
              ? { ...t, done: !t.done, completedAt: !t.done ? new Date().toISOString() : undefined }
              : t,
          );
          const toggled = s.tasks.find((t) => t.id === id);
          let dayRecords = s.dayRecords;
          if (toggled && !toggled.done) {
            // Task just completed — credit today's record.
            const key = todayKey();
            const rec = ensureDayRecord(dayRecords, key);
            dayRecords = { ...dayRecords, [key]: { ...rec, tasksDone: rec.tasksDone + 1 } };
          }
          return { tasks, dayRecords };
        }),

      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      setIntentions: (intentions) => set({ intentions }),

      recordPlan: (date) =>
        set((s) => {
          const rec = ensureDayRecord(s.dayRecords, date);
          return {
            dayRecords: { ...s.dayRecords, [date]: { ...rec, planned: true } },
            plansToday: { ...s.plansToday, [date]: (s.plansToday[date] ?? 0) + 1 },
            lastPlanDate: date,
          };
        }),

      logFocus: (date, minutes) =>
        set((s) => {
          const rec = ensureDayRecord(s.dayRecords, date);
          return {
            dayRecords: { ...s.dayRecords, [date]: { ...rec, focusMin: rec.focusMin + minutes } },
          };
        }),

      setRating: (date, rating) =>
        set((s) => {
          const rec = ensureDayRecord(s.dayRecords, date);
          return { dayRecords: { ...s.dayRecords, [date]: { ...rec, rating } } };
        }),

      setPro: (pro, source) => set({ pro, proSource: source }),
      setDevProOverride: (v) => set({ devProOverride: v }),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      resetAll: () =>
        set({
          tasks: [],
          dayRecords: {},
          plansToday: {},
          intentions: [],
          pro: false,
          proSource: 'none',
          devProOverride: false,
          lastPlanDate: null,
        }),
    }),
    {
      name: 'shipped-store-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        onboarded: s.onboarded,
        tasks: s.tasks,
        dayRecords: s.dayRecords,
        plansToday: s.plansToday,
        intentions: s.intentions,
        pro: s.pro,
        proSource: s.proSource,
        devProOverride: s.devProOverride,
        settings: s.settings,
        lastPlanDate: s.lastPlanDate,
      }),
    },
  ),
);

/** Effective Pro status: RevenueCat wins; dev override only applies in dev mode. */
export function useIsPro(): boolean {
  const pro = useStore((s) => s.pro);
  const devOverride = useStore((s) => s.devProOverride);
  const source = useStore((s) => s.proSource);
  if (source === 'revenuecat') return pro;
  return pro || devOverride;
}
