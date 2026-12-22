import { useEffect } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useHabitStore } from '../../store/useHabitStore'
import { usePeriod } from '../../hooks/usePeriod'

/** The one period switcher, shown in the same place on every tab. */
export default function PeriodNav({ fullWidth = false }: { fullWidth?: boolean }) {
  const { label, isCurrent, prev, next, goToToday } = usePeriod()
  const isLoading = useAppStore((s) => s.isLoading)

  // ← / → step through time, unless you're typing or a panel is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
      if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return
      const s = useAppStore.getState()
      if (s.isPanelOpen || s.isPlannedPanelOpen || s.editingKeyDate || s.editingKeyDateDefault) return
      if (useHabitStore.getState().selectedHabitId) return
      if (e.key === 'ArrowLeft') prev()
      else next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  const size = fullWidth ? 36 : 28
  const arrow: React.CSSProperties = {
    width: size, height: size, flexShrink: 0, borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)',
    fontSize: 20, fontWeight: 300, lineHeight: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: fullWidth ? 0 : 4 }}>
      <button onClick={prev} aria-label="Previous period" style={arrow}>‹</button>
      {/* Fixed width so the arrows never move between tabs */}
      <span aria-live="polite" style={{
        width: fullWidth ? undefined : 164, flex: fullWidth ? 1 : undefined,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, whiteSpace: 'nowrap',
        fontSize: fullWidth ? 'var(--font-size-md)' : 'var(--font-size-sm)',
        fontWeight: 'var(--font-weight-semibold)', letterSpacing: '-0.2px',
        color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums',
      }}>
        {isLoading && (
          <span style={{
            width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
            border: '2px solid var(--color-border)', borderTopColor: 'var(--color-accent)',
            animation: 'spin 0.7s linear infinite',
          }} />
        )}
        {label}
      </span>
      <button onClick={next} aria-label="Next period" style={arrow}>›</button>
      {!isCurrent && (
        <button onClick={goToToday} style={{
          height: size, marginLeft: 4, padding: '0 10px', borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)',
          fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)',
        }}>Today</button>
      )}
    </div>
  )
}
