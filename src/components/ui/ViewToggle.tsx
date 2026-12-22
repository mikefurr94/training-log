import { useAppStore } from '../../store/useAppStore'
import { useIsMobile } from '../../hooks/useIsMobile'
import type { CalendarView } from '../../utils/dateUtils'
import SegmentedControl from './SegmentedControl'

const VIEWS: { value: CalendarView; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: '6month', label: '6 Mo' },
  { value: 'year', label: 'Year' },
]

export default function ViewToggle() {
  const currentView = useAppStore((s) => s.currentView)
  const setView = useAppStore((s) => s.setView)
  const isMobile = useIsMobile()

  return (
    <SegmentedControl label="Calendar view" options={isMobile ? VIEWS.slice(0, 2) : VIEWS} value={currentView} onChange={setView} />
  )
}
