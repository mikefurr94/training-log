import { addWeeks, parseISO, startOfWeek } from 'date-fns'
import { useHabitStore } from '../../store/useHabitStore'
import type { HabitView } from '../../store/habitTypes'
import { getPeriodLabel } from '../../utils/dateUtils'

const VIEWS: { key: HabitView; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'grid', label: 'History' },
  { key: 'dashboard', label: 'Trends' },
]

/** Same look as the calendar's ViewToggle, so the header feels like one app. */
export function HabitViewToggle({ fullWidth = false }: { fullWidth?: boolean }) {
  const view = useHabitStore((s) => s.habitView)
  const setView = useHabitStore((s) => s.setHabitView)

  return (
    <div role="group" aria-label="Habit view" style={{
      display: 'flex', gap: 1, padding: 3,
      background: fullWidth ? 'var(--color-surface)' : 'var(--color-bg)',
      border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
    }}>
      {VIEWS.map(({ key, label }) => {
        const active = view === key
        return (
          <button key={key} onClick={() => setView(key)} aria-pressed={active} style={{
            flex: fullWidth ? 1 : undefined, padding: '5px 12px', borderRadius: 7,
            fontSize: 'var(--font-size-sm)', whiteSpace: 'nowrap',
            fontWeight: active ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
            color: active ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
            background: active ? 'var(--color-accent)' : 'transparent',
            transition: 'all var(--transition-fast)',
          }}>{label}</button>
        )
      })}
    </div>
  )
}

export function HabitWeekNav({ spread = false }: { spread?: boolean }) {
  const anchorDate = useHabitStore((s) => s.habitAnchor)
  const setAnchor = useHabitStore((s) => s.setHabitAnchor)
  const anchor = parseISO(anchorDate)
  const isCurrentWeek =
    startOfWeek(anchor, { weekStartsOn: 1 }).getTime() === startOfWeek(new Date(), { weekStartsOn: 1 }).getTime()

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: spread ? 0 : 4 }}>
      <NavButton label="Previous week" onClick={() => setAnchor(addWeeks(anchor, -1))}>‹</NavButton>
      <span style={{
        minWidth: 156, flex: spread ? 1 : undefined, textAlign: 'center', whiteSpace: 'nowrap',
        fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)',
        color: 'var(--color-text-primary)', letterSpacing: '-0.2px',
      }}>{getPeriodLabel('week', anchor)}</span>
      <NavButton label="Next week" onClick={() => setAnchor(addWeeks(anchor, 1))}>›</NavButton>
      {!isCurrentWeek && (
        <button onClick={() => setAnchor(new Date())} style={{
          marginLeft: 4, padding: '4px 10px', borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)',
          color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)',
        }}>Today</button>
      )}
    </div>
  )
}

function NavButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} style={{
      width: 28, height: 28, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)',
      color: 'var(--color-text-secondary)', fontSize: 20, fontWeight: 300, lineHeight: 1,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>{children}</button>
  )
}
