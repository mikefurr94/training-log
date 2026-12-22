import { format, parseISO } from 'date-fns'
import { useAppStore } from '../store/useAppStore'
import { useHabitStore } from '../store/useHabitStore'
import { getDateRange, getPeriodLabel, navigateAnchor } from '../utils/dateUtils'
import type { CalendarView } from '../utils/dateUtils'
import type { AppMode } from '../store/types'
import { useIsMobile } from './useIsMobile'

/**
 * The period every tab is looking at. All tabs share one anchor date, so moving
 * back in one keeps you there in the next; each tab only decides how much time
 * it shows around that date. Pages pass their own `mode` so they don't pick up
 * the next tab's period while animating out.
 */
export function usePeriod(mode?: AppMode) {
  const activeMode = useAppStore((s) => s.appMode)
  const appMode = mode ?? activeMode
  const currentView = useAppStore((s) => s.currentView)
  const reviewScope = useAppStore((s) => s.reviewScope)
  const habitView = useHabitStore((s) => s.habitView)
  const anchorDate = useAppStore((s) => s.anchorDate)
  const setAnchorDate = useAppStore((s) => s.setAnchorDate)
  const goToToday = useAppStore((s) => s.goToToday)
  const isMobile = useIsMobile()

  let view: CalendarView = 'week'
  if (appMode === 'calendar') view = currentView
  else if (appMode === 'grid') view = 'year'
  else if (appMode === 'review') view = isMobile ? 'week' : reviewScope
  else if (appMode === 'habits' && habitView === 'grid') view = isMobile ? 'quarter' : 'year'

  const anchor = parseISO(anchorDate)
  const { start, end } = getDateRange(view, anchor)
  const todayKey = format(new Date(), 'yyyy-MM-dd')

  return {
    view,
    anchor,
    start,
    end,
    label: getPeriodLabel(view, anchor),
    isCurrent: todayKey >= format(start, 'yyyy-MM-dd') && todayKey <= format(end, 'yyyy-MM-dd'),
    prev: () => setAnchorDate(navigateAnchor(view, anchor, 'prev')),
    next: () => setAnchorDate(navigateAnchor(view, anchor, 'next')),
    goToToday,
  }
}
