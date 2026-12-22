import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format } from 'date-fns'
import type { HabitDefinition, HabitCounts, HabitView } from './habitTypes'

const DEFAULT_HABITS: HabitDefinition[] = [
  { id: 'journal',    name: 'Journaling',    emoji: '📓', order: 0 },
  { id: 'meditate',   name: 'Meditation',    emoji: '🧘', order: 1 },
  { id: 'stretch',    name: 'Stretching',    emoji: '🤸', order: 2 },
  { id: 'probiotics', name: 'Probiotics',    emoji: '💊', order: 3 },
  { id: 'protein',    name: 'Protein shake', emoji: '🥤', order: 4 },
]

interface HabitStore {
  // Whose data is cached here, so one account never uploads another's habits
  ownerId: string | null
  claim: (userId: string) => void

  // ── Habits ──────────────────────────────────────────────────────────────
  habits: HabitDefinition[]
  habitCounts: HabitCounts
  habitView: HabitView
  habitAnchor: string // 'YYYY-MM-DD', any day in the week being shown
  selectedHabitId: string | null

  toggleHabitCompletion: (date: string, habitId: string, target: number) => void
  setHabitCounts: (counts: HabitCounts) => void
  addHabit: (habit: HabitDefinition) => void
  removeHabit: (id: string) => void
  reorderHabits: (habits: HabitDefinition[]) => void
  setHabitView: (view: HabitView) => void
  setHabitAnchor: (date: Date) => void
  setSelectedHabitId: (id: string | null) => void
  updateHabit: (id: string, updates: Partial<HabitDefinition>) => void
  moveHabit: (id: string, direction: 'up' | 'down') => void
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set) => ({
      ownerId: null,
      claim: (userId) =>
        set((s) => (s.ownerId === userId ? s : { ownerId: userId, habits: DEFAULT_HABITS, habitCounts: {} })),

      habits: DEFAULT_HABITS,
      habitCounts: {} as HabitCounts,
      habitView: 'week' as HabitView,
      habitAnchor: format(new Date(), 'yyyy-MM-dd'),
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

      setHabitAnchor: (date) => set({ habitAnchor: format(date, 'yyyy-MM-dd') }),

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
    }),
    {
      name: 'training-log-habits',
      partialize: (state) => ({
        ownerId: state.ownerId,
        habits: state.habits,
        habitCounts: state.habitCounts,
        habitView: state.habitView,
      }),
    }
  )
)
