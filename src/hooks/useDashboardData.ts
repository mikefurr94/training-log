import { useEffect, useRef } from 'react'
import { startOfYear, subWeeks, startOfWeek, endOfWeek, min } from 'date-fns'
import { useAppStore } from '../store/useAppStore'
import { fetchAllActivitiesInRange } from '../api/strava'

const WEEKS_TO_SHOW = 16

/**
 * Ensures activitiesByDate is populated for the full range the dashboard needs:
 * - Year-to-date (from Jan 1 of the year `asOf` falls in)
 * - The 16 weeks ending with `asOf`'s week
 *
 * Uses the same markRangeFetched / isRangeFetched caching as useActivities so
 * it never makes duplicate requests.
 */
export function useDashboardData(asOf: Date) {
  const store = useAppStore()
  const fetchingRef = useRef<string | null>(null) // the range being fetched

  useEffect(() => {
    if (!store.stravaConnected) return

    const today = new Date()

    // Dashboard needs from the earliest of:
    //   • start of this year (for YTD totals)
    //   • 16 weeks ago Monday (for the weekly stats chart)
    const yearStart = startOfYear(asOf)
    const sixteenWeeksAgo = startOfWeek(subWeeks(asOf, WEEKS_TO_SHOW - 1), { weekStartsOn: 1 })
    const rangeStart = min([yearStart, sixteenWeeksAgo])
    const weekEnd = endOfWeek(asOf, { weekStartsOn: 1 })
    const rangeEnd = min([weekEnd, today])
    if (rangeStart > rangeEnd) return // entirely in the future

    if (store.isRangeFetched(rangeStart, rangeEnd)) return

    const key = `${rangeStart.getTime()}-${weekEnd.getTime()}`
    if (fetchingRef.current === key) return
    fetchingRef.current = key
    store.setLoading(true)
    store.setError(null)

    fetchAllActivitiesInRange(rangeStart, rangeEnd)
      .then((activities) => {
        store.addActivities(activities)
        store.markRangeFetched(rangeStart, rangeEnd)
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
  }, [asOf.toDateString(), store.stravaConnected])

  return store.activitiesByDate
}
