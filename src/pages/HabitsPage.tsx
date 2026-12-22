import { useHabitSync } from '../hooks/useHabitSync'
import { useHabitStore } from '../store/useHabitStore'
import type { HabitView } from '../store/habitTypes'
import HabitWeekView from '../components/habits/HabitWeekView'
import HabitGridView from '../components/habits/HabitGridView'
import HabitDashboard from '../components/habits/HabitDashboard'
import HabitDetailPanel from '../components/habits/HabitDetailPanel'

const VIEWS: { key: HabitView; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'grid', label: 'Grid' },
  { key: 'dashboard', label: 'Dashboard' },
]

export default function HabitsPage() {
  const view = useHabitStore((s) => s.habitView)
  const setView = useHabitStore((s) => s.setHabitView)

  const ready = useHabitSync()

  if (!ready) {
    return <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-tertiary)' }}>Loading habits…</div>
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 12px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 2, padding: 3, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-full)' }}>
          {VIEWS.map((v) => (
            <button key={v.key} onClick={() => setView(v.key)} style={{
              padding: '4px 14px', fontSize: 'var(--font-size-sm)', borderRadius: 'var(--radius-full)',
              fontWeight: view === v.key ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
              color: view === v.key ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
              background: view === v.key ? 'var(--color-accent)' : 'transparent',
            }}>{v.label}</button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {view === 'week' && <HabitWeekView />}
        {view === 'grid' && <HabitGridView />}
        {view === 'dashboard' && <HabitDashboard />}
      </div>
      <HabitDetailPanel />
    </div>
  )
}
