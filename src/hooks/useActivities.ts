import { useEffect, useRef } from 'react'
import { useAppStore } from '../store/useAppStore'
import { useCalendarRange } from './useCalendarRange'
import type { DateRange } from '../utils/dateUtils'
import { fetchAllActivitiesInRange } from '../api/strava'

/** Loads activities for `range`, or for the calendar's current view if omitted. */
export function useActivities(range?: DateRange) {
  const store = useAppStore()
  const calendarRange = useCalendarRange()
  const { start, end } = range ?? calendarRange
  const fetchingRef = useRef<string | null>(null) // the range being fetched

  useEffect(() => {
    if (!store.stravaConnected) return
    if (store.isRangeFetched(start, end)) return
    const key = `${start.getTime()}-${end.getTime()}`
    if (fetchingRef.current === key) return

    const today = new Date()
    today.setHours(23, 59, 59, 999)

    // If the entire range is in the future, Strava has nothing to return.
    // Mark it fetched immediately so we don't keep retrying.
    if (start > today) {
      store.markRangeFetched(start, end)
      return
    }

    // Clip the fetch end to today — Strava 400s on purely future timestamps.
    const fetchEnd = end > today ? today : end

    fetchingRef.current = key
    store.setLoading(true)
    store.setError(null)

    fetchAllActivitiesInRange(start, fetchEnd)
      .then((activities) => {
        store.addActivities(activities)
        store.markRangeFetched(start, end) // mark the full requested range as done
      })
      .catch((err: Error) => {
        store.setError(err.message)
      })
      .finally(() => {
        // A newer range may have started loading since
        if (fetchingRef.current !== key) return
        store.setLoading(false)
        fetchingRef.current = null
      })
  }, [start.getTime(), end.getTime(), store.stravaConnected])

  return store.activitiesByDate
}
