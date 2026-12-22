import { useHabitStore } from '../../store/useHabitStore'
import type { HabitView } from '../../store/habitTypes'
import SegmentedControl from '../ui/SegmentedControl'

const VIEWS: { value: HabitView; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'grid', label: 'History' },
  { value: 'dashboard', label: 'Trends' },
]

export function HabitViewToggle({ fullWidth = false }: { fullWidth?: boolean }) {
  const view = useHabitStore((s) => s.habitView)
  const setView = useHabitStore((s) => s.setHabitView)
  return <SegmentedControl label="Habit view" options={VIEWS} value={view} onChange={setView} fullWidth={fullWidth} />
}
