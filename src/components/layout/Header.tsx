import { useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useMikeStyle } from '../../hooks/useMikeStyle'
import ViewToggle from '../ui/ViewToggle'
import ActivityFilters from '../ui/ActivityFilters'
import PeriodNav from '../ui/PeriodNav'
import SegmentedControl from '../ui/SegmentedControl'
import { HabitViewToggle } from '../habits/HabitControls'
import type { AppMode, ReviewScope } from '../../store/types'

// ── Tab SVG Icons (same style as SideNav) ────────────────────────────────────

function IconCalendar({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function IconGrid({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}

function IconDashboard({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="3" y1="20" x2="21" y2="20" />
    </svg>
  )
}

function IconReview({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  )
}

function IconHabits({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  )
}

function IconWeekly({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M8 15l2 2 4-4" />
    </svg>
  )
}

// ── Tab Definitions ───────────────────────────────────────────────────────────

const TRAINING_TABS: { mode: AppMode; label: string; Icon: React.FC<{ color: string }> }[] = [
  { mode: 'calendar',  label: 'Calendar',  Icon: IconCalendar },
  { mode: 'grid',      label: 'Grid',      Icon: IconGrid },
  { mode: 'dashboard', label: 'Dashboard', Icon: IconDashboard },
  { mode: 'review',    label: 'Review',    Icon: IconReview },
  // Race predictor is hidden for now; restore this line to bring it back.
  // { mode: 'predictor', label: 'Predictor', Icon: IconPredictor },
  { mode: 'habits',    label: 'Habits',    Icon: IconHabits },
]

const REVIEW_SCOPES: { value: ReviewScope; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
]

export default function Header() {
  const isMobile = useIsMobile()
  const activeApp = useAppStore((s) => s.activeApp)
  // Coach has its own header built into the page
  if (activeApp === 'coach' && !isMobile) return null
  if (isMobile) return <MobileHeader />
  return <DesktopHeader />
}

// ── Desktop Header ──────────────────────────────────────────────────────────

function DesktopHeader() {
  const distanceUnit = useAppStore((s) => s.distanceUnit)
  const setDistanceUnit = useAppStore((s) => s.setDistanceUnit)
  const activeApp = useAppStore((s) => s.activeApp)
  const appMode = useAppStore((s) => s.appMode)
  const showPlan = useAppStore((s) => s.showPlan)
  const toggleShowPlan = useAppStore((s) => s.toggleShowPlan)

  const isTraining = activeApp === 'training'
  const reviewScope = useAppStore((s) => s.reviewScope)
  const setReviewScope = useAppStore((s) => s.setReviewScope)
  const isHabitsMode = isTraining && appMode === 'habits'
  const isCalendarMode = isTraining && appMode === 'calendar'
  const showPeriodNav = isTraining && appMode !== 'predictor'
  const showFilters = isTraining && (appMode === 'calendar' || appMode === 'grid' || appMode === 'dashboard' || appMode === 'review')

  return (
    <header className="ms-header" style={{
      height: 60,
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '0 12px',
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      flexShrink: 0,
      position: 'relative',
      zIndex: 10,
      overflow: 'visible',
      minWidth: 0,
    }}>
      {showPeriodNav && <PeriodNav />}

      <div style={{ flex: 1 }} />

      {isHabitsMode && <HabitViewToggle />}

      {showFilters && (
        <div style={{ flexShrink: 1, minWidth: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
          <ActivityFilters />
        </div>
      )}

      {/* Plan overlay toggle — available in calendar and grid modes */}
      {isTraining && (appMode === 'calendar' || appMode === 'grid') && (
        <>
          <div className="ms-divider" style={{ width: 1, height: 28, background: 'var(--color-border)' }} />
          <button
            className="ms-btn-sm ms-choice"
            data-on={showPlan}
            onClick={toggleShowPlan}
            title={showPlan ? 'Hide training plan overlay' : 'Show training plan overlay'}
            style={{
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: showPlan ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
              color: showPlan ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              background: showPlan ? 'var(--color-accent-light)' : 'transparent',
              border: showPlan ? '1.5px solid var(--color-accent)' : '1.5px dashed var(--color-border)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all var(--transition-fast)',
            }}
          >
            Plan
          </button>
        </>
      )}

      {isCalendarMode && (
        <>
          <ViewToggle />
          <div className="ms-divider" style={{ width: 1, height: 28, background: 'var(--color-border)' }} />
        </>
      )}

      {isTraining && appMode === 'review' && (
        <SegmentedControl label="Review period" options={REVIEW_SCOPES} value={reviewScope} onChange={setReviewScope} />
      )}

      {isTraining && appMode !== 'habits' && (
        <button className="ms-btn-sm ms-btn-ghost" onClick={() => setDistanceUnit(distanceUnit === 'mi' ? 'km' : 'mi')} style={{
          padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-sm)',
          fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)',
          background: 'transparent', border: '1px solid var(--color-border)', cursor: 'pointer', minWidth: 42,
        }} title="Toggle distance unit">{distanceUnit}</button>
      )}
    </header>
  )
}

// ── Mobile Header ────────────────────────────────────────────────────────────

function MobileHeader() {
  const distanceUnit = useAppStore((s) => s.distanceUnit)
  const setDistanceUnit = useAppStore((s) => s.setDistanceUnit)
  const activeApp = useAppStore((s) => s.activeApp)
  const appMode = useAppStore((s) => s.appMode)
  const showPlan = useAppStore((s) => s.showPlan)
  const toggleShowPlan = useAppStore((s) => s.toggleShowPlan)
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const isTraining = activeApp === 'training'
  const isCalendarMode = isTraining && appMode === 'calendar'
  const showFilters = isTraining && (appMode === 'calendar' || appMode === 'grid' || appMode === 'dashboard' || appMode === 'review')
  const [showMore, setShowMore] = useState(false)
  const mike = useMikeStyle()
  const setFeatureFlag = useAppStore((s) => s.setFeatureFlag)

  const appLabel = activeApp === 'training' ? 'Training' : 'Coach'
  const appEmoji = activeApp === 'training' ? '🏃' : '💬'

  return (
    <>
      <header style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        flexShrink: 0,
        position: 'relative',
        zIndex: 10,
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}>
        {/* Row 1: hamburger + app name + settings */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px' }}>
          {/* Current app indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <span style={{ fontSize: 16 }}>{appEmoji}</span>
            <span style={{
              fontWeight: 700, fontSize: 'var(--font-size-sm)',
              color: 'var(--color-text-primary)', letterSpacing: '-0.3px',
            }}>{appLabel}</span>
          </div>

          <div style={{ flex: 1 }} />

          {/* More settings button */}
          <button onClick={() => setShowMore(v => !v)} style={{
            width: 32, height: 32, borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)', background: showMore ? 'var(--color-bg)' : 'transparent',
            color: 'var(--color-text-secondary)', fontSize: 14,
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
          }}>⋯</button>
        </div>
        {isTraining && appMode !== 'predictor' && (
          <div style={{ padding: '0 12px 10px' }}><PeriodNav fullWidth /></div>
        )}
      </header>

      {/* Expandable menu */}
      {showMore && (
        <div style={{
          padding: '8px 12px', background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column', gap: 8, zIndex: 9, flexShrink: 0,
        }}>
          {showFilters && (
            <div style={{ overflow: 'auto' }}>
              <ActivityFilters />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {isCalendarMode && <ViewToggle />}
            {/* Plan overlay toggle */}
            {isTraining && (appMode === 'calendar' || appMode === 'grid') && (
              <button
                className="ms-btn-sm ms-choice"
                data-on={showPlan}
                onClick={toggleShowPlan}
                style={{
                  padding: '5px 12px',
                  borderRadius: 7,
                  fontSize: 'var(--font-size-sm)',
                  fontWeight: showPlan ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
                  color: showPlan ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                  background: showPlan ? 'var(--color-accent-light)' : 'transparent',
                  border: showPlan ? '1.5px solid var(--color-accent)' : '1.5px dashed var(--color-border)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all var(--transition-fast)',
                }}
              >
                Plan
              </button>
            )}
            {isTraining && appMode !== 'habits' && (
              <button className="ms-btn-sm ms-btn-ghost" onClick={() => setDistanceUnit(distanceUnit === 'mi' ? 'km' : 'mi')} style={{
                padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--font-size-sm)', fontWeight: 500,
                color: 'var(--color-text-secondary)', background: 'transparent',
                border: '1px solid var(--color-border)', cursor: 'pointer',
              }}>{distanceUnit}</button>
            )}
            <button
              className="ms-btn-sm ms-btn-ghost"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '4px 10px', borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--font-size-sm)', fontWeight: 500,
                color: 'var(--color-text-secondary)', background: 'transparent',
                border: '1px solid var(--color-border)', cursor: 'pointer',
              }}
            >
              <IconThemeMobile isDark={theme === 'dark'} />
              <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
            </button>
            <button className="ms-btn-sm ms-btn-ghost" onClick={() => setFeatureFlag('mikeStyle', !mike)} style={{
              padding: '4px 10px', borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--font-size-sm)', fontWeight: 500,
              color: 'var(--color-text-secondary)', background: 'transparent',
              border: '1px solid var(--color-border)', cursor: 'pointer',
            }}>{mike ? 'Classic look' : 'Mike style'}</button>
          </div>
        </div>
      )}
    </>
  )
}

function IconThemeMobile({ isDark }: { isDark: boolean }) {
  return isDark ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

// ── Mobile Bottom Tab Bar ────────────────────────────────────────────────────

export function MobileTabBar() {
  const activeApp = useAppStore((s) => s.activeApp)
  const appMode = useAppStore((s) => s.appMode)
  const setAppMode = useAppStore((s) => s.setAppMode)

  if (activeApp !== 'training') return null

  const tabs = TRAINING_TABS
  const currentMode = appMode
  const setMode = (mode: string) => setAppMode(mode as AppMode)

  return (
    <nav style={{
      display: 'flex', alignItems: 'stretch',
      background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
      flexShrink: 0, paddingBottom: 'env(safe-area-inset-bottom, 0px)', zIndex: 10,
    }}>
      {tabs.map(({ mode, label, Icon }) => {
        const active = currentMode === mode
        const iconColor = active ? 'var(--color-accent)' : 'var(--color-text-tertiary)'
        return (
          <button key={mode} onClick={() => setMode(mode)} style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 2,
            padding: '6px 4px 4px', background: 'transparent', border: 'none',
            cursor: 'pointer', minHeight: 48, position: 'relative',
          }}>
            <Icon color={iconColor} />
            <span style={{
              fontSize: 10, fontWeight: active ? 700 : 500,
              color: active ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
              letterSpacing: '-0.1px',
            }}>{label}</span>
            {active && (
              <div style={{
                position: 'absolute', top: 0, left: '20%', right: '20%',
                height: 2, borderRadius: 1, background: 'var(--color-accent)',
              }} />
            )}
          </button>
        )
      })}
    </nav>
  )
}
