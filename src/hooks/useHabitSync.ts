import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useHabitStore } from '../store/useHabitStore'
import { loadHabitDays, loadHabitDefinitions, saveHabitDay, saveHabitDefinitions } from '../api/habits'
import type { HabitCounts } from '../store/habitTypes'

/**
 * Loads habits from the server, then saves whatever changes. Stays 'loading'
 * until the load finishes so early clicks can't overwrite saved history.
 */
export function useHabitSync() {
  const userId = useAppStore((s) => s.user?.id)
  const setError = useAppStore((s) => s.setError)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    let unsubscribe = () => {}
    let timer: ReturnType<typeof setTimeout> | undefined
    let pending: (() => void) | undefined
    let queue: Promise<unknown> = Promise.resolve()

    // One save at a time, so an older write can't land after a newer one
    const save = (fn: () => Promise<unknown>) => {
      queue = queue.then(fn).catch((err: Error) => setError(err.message))
    }

    const completed = (day: Record<string, number> = {}) => {
      const habits = useHabitStore.getState().habits
      return Object.keys(day).filter((id) => day[id] >= (habits.find((h) => h.id === id)?.dailyTarget ?? 1))
    }

    useHabitStore.getState().claim(userId)

    Promise.all([loadHabitDays(), loadHabitDefinitions()])
      .then(([days, habits]) => {
        if (cancelled) return
        if (habits.length > 0) useHabitStore.getState().reorderHabits(habits)
        else save(() => saveHabitDefinitions(useHabitStore.getState().habits))

        // The server is the source of truth; keep local partial counts
        const { habitCounts: local, habits: current } = useHabitStore.getState()
        const counts: HabitCounts = {}
        for (const date of new Set([...Object.keys(local), ...Object.keys(days)])) {
          const day: Record<string, number> = {}
          for (const [id, n] of Object.entries(local[date] ?? {})) {
            if (n < (current.find((h) => h.id === id)?.dailyTarget ?? 1)) day[id] = n
          }
          for (const id of days[date] ?? []) {
            day[id] = current.find((h) => h.id === id)?.dailyTarget ?? 1
          }
          counts[date] = day
        }
        useHabitStore.getState().setHabitCounts(counts)

        unsubscribe = useHabitStore.subscribe((state, prev) => {
          if (state.habitCounts !== prev.habitCounts) {
            for (const [date, day] of Object.entries(state.habitCounts)) {
              if (day !== prev.habitCounts[date]) {
                const ids = completed(day)
                save(() => saveHabitDay(date, ids))
              }
            }
          }
          if (state.habits !== prev.habits) {
            clearTimeout(timer)
            pending = () => {
              pending = undefined
              save(() => saveHabitDefinitions(state.habits))
            }
            timer = setTimeout(pending, 800)
          }
        })
        setStatus('ready')
      })
      .catch((err: Error) => {
        if (cancelled) return
        setError(err.message)
        setStatus('error')
      })

    return () => {
      cancelled = true
      unsubscribe()
      clearTimeout(timer)
      pending?.()
    }
  }, [userId, setError])

  return status
}
