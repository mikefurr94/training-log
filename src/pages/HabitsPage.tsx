import { useHabitSync } from '../hooks/useHabitSync'
import { useIsMobile } from '../hooks/useIsMobile'
import { useHabitStore } from '../store/useHabitStore'
import { HabitViewToggle } from '../components/habits/HabitControls'
import HabitWeekView from '../components/habits/HabitWeekView'
import HabitGridView from '../components/habits/HabitGridView'
import HabitDashboard from '../components/habits/HabitDashboard'
import HabitDetailPanel from '../components/habits/HabitDetailPanel'

export default function HabitsPage() {
  const view = useHabitStore((s) => s.habitView)
  const isMobile = useIsMobile()
  const status = useHabitSync()

  return (
    <div style={{ position: 'relative', height: '100%', overflow: 'hidden' }}>
      <div style={{ height: '100%', overflow: 'auto' }}>
        <div style={{
          maxWidth: 1080, margin: '0 auto',
          padding: isMobile ? '12px 16px 32px' : '28px 32px 48px',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
          {/* On desktop this lives in the app header */}
          {isMobile && <HabitViewToggle fullWidth />}

          {status === 'loading' && <Skeleton isMobile={isMobile} />}
          {status === 'error' && (
            <div style={{
              padding: 40, textAlign: 'center', border: '1px dashed var(--color-border)',
              borderRadius: 'var(--radius-lg)', color: 'var(--color-text-secondary)',
            }}>
              <p style={{ marginBottom: 12 }}>Couldn't load your habits.</p>
              <button onClick={() => window.location.reload()} style={{
                height: 36, padding: '0 16px', borderRadius: 'var(--radius-md)',
                background: 'var(--color-accent)', color: '#fff', fontWeight: 600,
              }}>Try again</button>
            </div>
          )}
          {status === 'ready' && view === 'week' && <HabitWeekView />}
          {status === 'ready' && view === 'grid' && <HabitGridView />}
          {status === 'ready' && view === 'dashboard' && <HabitDashboard />}
        </div>
      </div>
      <HabitDetailPanel />
    </div>
  )
}

function Skeleton({ isMobile }: { isMobile: boolean }) {
  return (
    <div aria-label="Loading habits" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="skeleton" style={{ height: isMobile ? 72 : 96, borderRadius: 'var(--radius-lg)' }} />
      <div className="skeleton" style={{ height: 340, borderRadius: 'var(--radius-lg)' }} />
    </div>
  )
}
