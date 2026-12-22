import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { HabitDefinition, HabitCounts, HabitView, ThemeMode } from './habitTypes'

const DEFAULT_HABITS: HabitDefinition[] = [
  { id: 'journal',    name: 'Journaling',    emoji: '📓', order: 0 },
  { id: 'meditate',   name: 'Meditation',    emoji: '🧘', order: 1 },
  { id: 'stretch',    name: 'Stretching',    emoji: '🤸', order: 2 },
  { id: 'probiotics', name: 'Probiotics',    emoji: '💊', order: 3 },
  { id: 'protein',    name: 'Protein shake', emoji: '🥤', order: 4 },
]

interface HabitStore {
  // ── Identity ──────────────────────────────────────────────────────────────
  // Reuses the existing Supabase tables, which are keyed on the Strava athlete id.
  // Seeded from VITE_ATHLETE_ID if set, otherwise entered once via the login gate.
  athleteId: number | null
  setAthleteId: (id: number | null) => void

  // ── Habits ──────────────────────────────────────────────────────────────
  habits: HabitDefinition[]
  habitCounts: HabitCounts
  habitView: HabitView
  selectedHabitId: string | null

  toggleHabitCompletion: (date: string, habitId: string, target: number) => void
  setHabitCounts: (counts: HabitCounts) => void
  addHabit: (habit: HabitDefinition) => void
  removeHabit: (id: string) => void
  reorderHabits: (habits: HabitDefinition[]) => void
  setHabitView: (view: HabitView) => void
  setSelectedHabitId: (id: string | null) => void
  updateHabit: (id: string, updates: Partial<HabitDefinition>) => void
  moveHabit: (id: string, direction: 'up' | 'down') => void

  // ── Theme ──────────────────────────────────────────────────────────────────
  theme: ThemeMode
  toggleTheme: () => void
}

const envAthleteId = (() => {
  const raw = import.meta.env.VITE_ATHLETE_ID as string | undefined
  const n = raw ? Number(raw) : NaN
  return Number.isFinite(n) && n > 0 ? n : null
})()

export const useHabitStore = create<HabitStore>()(
  persist(
    (set) => ({
      athleteId: envAthleteId,
      setAthleteId: (id) => set({ athleteId: id }),

      habits: DEFAULT_HABITS,
      habitCounts: {} as HabitCounts,
      habitView: 'week' as HabitView,
      selectedHabitId: null,

      toggleHabitCompletion: (date, habitId, target) =>
        set((s) => {
          const dayCounts = s.habitCounts[date] ?? {}
          const current = dayCounts[habitId] ?? 0
          const next = current >= target ? 0 : current + 1
          return {
            habitCounts: {
              ...s.habitCounts,
              [date]: { ...dayCounts, [habitId]: next },
            },
          }
        }),

      setHabitCounts: (counts) => set({ habitCounts: counts }),

      addHabit: (habit) => set((s) => ({ habits: [...s.habits, habit] })),

      removeHabit: (id) =>
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      reorderHabits: (habits) => set({ habits }),

      setHabitView: (view) => set({ habitView: view }),

      setSelectedHabitId: (id) => set({ selectedHabitId: id }),

      updateHabit: (id, updates) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
        })),

      moveHabit: (id, direction) =>
        set((s) => {
          const target = s.habits.find((h) => h.id === id)
          if (!target) return s
          // Only swap within the same visible grouping (archived state + frequency),
          // matching how HabitWeekView renders habits. Otherwise a swap with an
          // invisible neighbor looks like a dropped/delayed click.
          const targetFreq = target.frequency ?? 'daily'
          const peers = s.habits
            .filter((h) => !!h.archived === !!target.archived && (h.frequency ?? 'daily') === targetFreq)
            .sort((a, b) => a.order - b.order)
          const idx = peers.findIndex((h) => h.id === id)
          const swapIdx = direction === 'up' ? idx - 1 : idx + 1
          if (swapIdx < 0 || swapIdx >= peers.length) return s
          const a = peers[idx]
          const b = peers[swapIdx]
          return {
            habits: s.habits.map((h) => {
              if (h.id === a.id) return { ...h, order: b.order }
              if (h.id === b.id) return { ...h, order: a.order }
              return h
            }),
          }
        }),

      theme: 'light' as ThemeMode,
      toggleTheme: () =>
        set((s) => {
          const newTheme = s.theme === 'light' ? 'dark' : 'light'
          document.documentElement.setAttribute('data-theme', newTheme)
          return { theme: newTheme }
        }),
    }),
    {
      name: 'training-log-habits',
      partialize: (state) => ({
        athleteId: state.athleteId,
        habits: state.habits,
        habitCounts: state.habitCounts,
        habitView: state.habitView,
        theme: state.theme,
      }),
    }
  )
)
