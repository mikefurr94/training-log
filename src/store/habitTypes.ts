// ── Habit Tracker Types ──────────────────────────────────────────────────────

export type HabitFrequency = 'daily' | 'weekly'

export interface HabitDefinition {
  id: string
  name: string
  emoji: string
  order: number
  notes?: string
  archived?: boolean
  weeklyGoal?: number        // completions per week to consider goal met (1-7 for daily, 1 for weekly)
  frequency?: HabitFrequency // defaults to 'daily'
  color?: string             // hex color for grid display; falls back to palette if unset
  dailyTarget?: number       // how many times per day to complete (default 1)
}

/** Maps 'YYYY-MM-DD' → array of completed habit IDs */
export type HabitCompletions = Record<string, string[]>

/** Maps 'YYYY-MM-DD' → { habitId → count } */
export type HabitCounts = Record<string, Record<string, number>>

export type HabitView = 'week' | 'grid' | 'dashboard'

export type ThemeMode = 'light' | 'dark'
