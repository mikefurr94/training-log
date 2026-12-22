import React, { useState, useMemo } from 'react'
import { startOfWeek, endOfWeek, format } from 'date-fns'
import { useAppStore } from '../store/useAppStore'
import { useActivities } from '../hooks/useActivities'
import { usePeriod } from '../hooks/usePeriod'
import { getPeriodLabel } from '../utils/dateUtils'
import { useWeekPlan } from '../hooks/useWeekPlan'
import { useIsMobile } from '../hooks/useIsMobile'
import WeekReviewCell from '../components/planning/WeekReviewCell'
import MonthReviewGrid from '../components/planning/MonthReviewGrid'
import StatusIcon from '../components/ui/StatusIcon'
import QuarterReviewGrid from '../components/planning/QuarterReviewGrid'
import { STATUS_COLORS, matchActualToPlanned, getPlannedActivityLabel, getPlannedActivityEmoji, secondsToPaceString, speedToSecondsPerMile } from '../utils/planningUtils'
import type { PlanStatus, PlannedActivity, StravaActivity, PlanMatchResult } from '../store/types'

const STATUSES: PlanStatus[] = ['completed', 'partial', 'missed']
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function WeekReviewPage() {
  const { view: scope, anchor, start, end } = usePeriod('review')
  const setAnchor = useAppStore((s) => s.setAnchorDate)
  const setScope = useAppStore((s) => s.setReviewScope)
  const [showExport, setShowExport] = useState(false)
  const isMobile = useIsMobile()

  const weekStart = startOfWeek(anchor, { weekStartsOn: 1 })
  // Month and quarter grids show whole weeks, so load to the week edges
  const activitiesByDate = useActivities({
    start: startOfWeek(start, { weekStartsOn: 1 }),
    end: endOfWeek(end, { weekStartsOn: 1 }),
  })
  const selectActivity = useAppStore((s) => s.selectActivity)
  const weekPlan = useWeekPlan(weekStart)

  const weekLabel = getPeriodLabel('week', anchor)

  const days = useMemo(() =>
    weekPlan.map((day) => ({
      date: day.date,
      dayIndex: day.dayIndex,
      planned: day.activities,
      actuals: activitiesByDate[format(day.date, 'yyyy-MM-dd')] ?? [],
    })),
    [weekPlan, activitiesByDate]
  )

  const { completed, partial, missed } = useMemo(() => {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    let completed = 0, partial = 0, missed = 0
    for (const day of days) {
      if (day.date > today) continue
      const results = matchActualToPlanned(day.planned, day.actuals)
      if (results.length === 0) continue
      if (results.some(r => r.status === 'missed')) missed++
      else if (results.some(r => r.status === 'partial')) partial++
      else completed++
    }
    return { completed, partial, missed }
  }, [days])

  const total = completed + partial + missed

  function handleSelectWeekFromGrid(ws: Date) {
    setAnchor(ws)
    setScope('week')
  }

  return (
    <div style={{
      height: '100%', overflow: 'auto',
      padding: isMobile ? '12px 12px 24px' : '24px 24px 40px',
      display: 'flex', flexDirection: 'column', gap: isMobile ? 12 : 20,
    }}>
      {scope === 'week' && !isMobile && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Legend; on mobile the summary bar covers it */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {STATUSES.map((s) => {
              const colors = STATUS_COLORS[s]
              return (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 12 }}><StatusIcon status={s} /></span>
                  <span style={{ fontSize: 11, color: colors.text, fontWeight: 600, textTransform: 'capitalize' }}>{s}</span>
                </div>
              )
            })}
          </div>
          <div style={{ flex: 1 }} />
          <button className="ms-btn-sm ms-choice" data-on={showExport} onClick={() => setShowExport((v) => !v)} style={{
            ...ghostBtnStyle,
            background: showExport ? 'var(--color-accent-light)' : 'transparent',
            color: showExport ? 'var(--color-accent)' : 'var(--color-text-secondary)',
            borderColor: showExport ? 'var(--color-accent)' : 'var(--color-border)',
          }}>Summary</button>
        </div>
      )}

      {/* Export modal */}
      {showExport && scope === 'week' && (
        <ExportModal days={days} weekLabel={weekLabel} onClose={() => setShowExport(false)} isMobile={isMobile} />
      )}

      {/* Content based on scope */}
      {scope === 'week' && (
        <>
          {/* Review grid - vertical stack on mobile, horizontal on desktop */}
          <div style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? 0 : 8,
            flex: isMobile ? undefined : 1,
            minHeight: isMobile ? undefined : 380,
            border: isMobile ? '1px solid var(--color-border)' : undefined,
            borderRadius: isMobile ? 'var(--radius-md)' : undefined,
            overflow: isMobile ? 'hidden' : undefined,
          }}>
            {days.map((day, i) => (
              <div key={format(day.date, 'yyyy-MM-dd')} className="ms-equal" style={{
                flex: isMobile ? undefined : 1,
                borderBottom: isMobile && i < 6 ? '1px solid var(--color-border)' : undefined,
              }}>
                <WeekReviewCell
                  date={day.date}
                  planned={day.planned}
                  actuals={day.actuals}
                  onSelectActivity={selectActivity}
                  compact={isMobile}
                />
              </div>
            ))}
          </div>

          {/* Summary bar */}
          <div className="ms-card" style={{
            display: 'flex', gap: isMobile ? 8 : 16,
            padding: isMobile ? '10px 12px' : '14px 20px',
            background: 'var(--color-surface)', border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)', alignItems: 'center', flexShrink: 0,
            flexWrap: isMobile ? 'wrap' : undefined,
          }}>
            {!isMobile && (
              <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, color: 'var(--color-text-secondary)', marginRight: 4 }}>
                Week summary:
              </span>
            )}
            {([['completed', completed], ['partial', partial], ['missed', missed]] as [PlanStatus, number][]).map(([status, value]) => {
              const c = STATUS_COLORS[status]
              return (
                <div key={status} style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 3 : 5 }}>
                  <span style={{ fontSize: isMobile ? 11 : 13 }}><StatusIcon status={status} /></span>
                  <span style={{ fontSize: isMobile ? 12 : 'var(--font-size-sm)', color: c.text, fontWeight: 700 }}>{value}</span>
                  <span style={{ fontSize: isMobile ? 10 : 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', textTransform: 'capitalize' }}>{status}</span>
                </div>
              )
            })}
            {total > 0 && (
              <div style={{ marginLeft: 'auto', fontSize: isMobile ? 12 : 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                <span style={{ fontWeight: 700, color: STATUS_COLORS.completed.text }}>{Math.round((completed / total) * 100)}%</span>
              </div>
            )}
            {total === 0 && (
              <span style={{ fontSize: isMobile ? 11 : 'var(--font-size-sm)', color: 'var(--color-text-tertiary)', fontStyle: 'italic' }}>
                No planned activities
              </span>
            )}
          </div>
        </>
      )}

      {scope === 'month' && (
        <MonthReviewGrid anchor={anchor} onSelectWeek={handleSelectWeekFromGrid} />
      )}

      {scope === 'quarter' && (
        <QuarterReviewGrid anchor={anchor} onSelectWeek={handleSelectWeekFromGrid} />
      )}
    </div>
  )
}

// ── Export panel ──────────────────────────────────────────────────────────────

interface DayData {
  date: Date; dayIndex: number; planned: PlannedActivity[]; actuals: StravaActivity[]
}

function ExportModal({ days, weekLabel, onClose, isMobile }: { days: DayData[]; weekLabel: string; onClose: () => void; isMobile: boolean }) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const rows: ExportRow[] = []
  for (const day of days) {
    const dayName = DAY_LABELS[day.date.getDay()]
    const isFuture = day.date > today
    const results = matchActualToPlanned(day.planned, day.actuals)

    const matchedIds = new Set(results.map((r) => r.actualActivityId).filter(Boolean))
    const unplannedActs = day.actuals.filter((a) => !matchedIds.has(a.id))
    const absorbedIds = new Set<number>()

    for (const result of results) {
      let actual = result.actualActivityId ? day.actuals.find((a) => a.id === result.actualActivityId) : undefined
      // For missed planned activities, show what was actually done that day (if anything)
      if (result.status === 'missed') {
        const unabsorbed = unplannedActs.find((a) => !absorbedIds.has(a.id))
        if (unabsorbed) {
          actual = unabsorbed
          absorbedIds.add(unabsorbed.id)
        }
      }
      rows.push({ dayName, result, actual, isUnplanned: false, isFuture })
    }

    for (const act of unplannedActs.filter((a) => !absorbedIds.has(a.id))) {
      rows.push({ dayName, result: null, actual: act, isUnplanned: true, isFuture })
    }

    if (results.length === 0 && day.actuals.length === 0) {
      rows.push({ dayName, result: null, actual: null, isUnplanned: false, isFuture })
    }
  }

  let completed = 0, partial = 0, missed = 0
  for (const day of days) {
    if (day.date > today) continue
    const results = matchActualToPlanned(day.planned, day.actuals)
    if (results.length === 0) continue
    if (results.some(r => r.status === 'missed')) missed++
    else if (results.some(r => r.status === 'partial')) partial++
    else completed++
  }
  const total = completed + partial + missed
  const pct = total > 0 ? Math.round((completed / total) * 100) : null

  const thStyle: React.CSSProperties = {
    padding: isMobile ? '8px 10px' : '11px 20px', fontSize: 10, fontWeight: 700,
    textTransform: 'uppercase' as const, letterSpacing: '0.07em',
    color: 'var(--color-text-tertiary)', textAlign: 'left',
    borderBottom: '1px solid var(--color-border)', whiteSpace: 'nowrap',
    background: 'var(--color-bg)',
  }

  const table = (
    <div style={{
      background: 'var(--color-surface)', borderRadius: 'var(--radius-md)',
      overflow: 'auto', border: '1px solid var(--color-border)',
      width: isMobile ? '95vw' : 700, maxWidth: '95vw', maxHeight: isMobile ? '85vh' : undefined,
      boxShadow: 'var(--ms-shadow, 0 20px 60px rgba(0,0,0,0.18), 0 4px 16px rgba(0,0,0,0.10))',
    }}>
      <div style={{
        padding: isMobile ? '12px 16px' : '20px 28px 18px', borderBottom: '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', gap: 10, background: 'var(--color-surface)', position: 'sticky', top: 0, zIndex: 1,
      }}>
        <div>
          <div style={{ fontSize: 'var(--font-size-sm)', fontWeight: 700, color: 'var(--color-text-primary)' }}>Week of {weekLabel}</div>
          {pct !== null && (
            <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', marginTop: 2 }}>
              {completed}/{total} completed · {pct}%
            </div>
          )}
        </div>
        <button className="ms-icon-btn" onClick={onClose} aria-label="Close" style={{
          marginLeft: 'auto', width: 28, height: 28, borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--color-border)', background: 'transparent',
          color: 'var(--color-text-tertiary)', fontSize: 18, lineHeight: 1, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>×</button>
      </div>

      <div style={{ padding: isMobile ? '8px 8px' : '16px 20px', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
          <colgroup>
            <col style={{ width: isMobile ? 40 : 56 }} />
            <col style={{ width: '35%' }} />
            <col />
            <col style={{ width: isMobile ? 60 : 120 }} />
          </colgroup>
          <thead>
            <tr>
              <th style={thStyle}>Day</th>
              <th style={{ ...thStyle, borderLeft: '1px solid var(--color-border)' }}>Target</th>
              <th style={{ ...thStyle, borderLeft: '1px solid var(--color-border)' }}>Actual</th>
              <th style={{ ...thStyle, borderLeft: '1px solid var(--color-border)', textAlign: 'center', padding: isMobile ? '8px 4px' : '11px 16px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const isEven = i % 2 === 0
              const rowBg = isEven ? 'var(--color-surface)' : 'var(--color-bg)'
              const statusColors = (!row.isFuture && row.result) ? STATUS_COLORS[row.result.status] : null
              const targetCell = row.result ? `${getPlannedActivityEmoji(row.result.planned)}  ${getPlannedActivityLabel(row.result.planned)}` : '—'
              const actualCell = row.isFuture ? '—' : buildActualLabel(row.result, row.actual, row.isUnplanned)
              const statusIcon = row.isFuture ? '' : (row.result ? <StatusIcon status={row.result.status} /> : row.isUnplanned ? '➕' : '')
              const tdBase: React.CSSProperties = {
                padding: isMobile ? '8px 8px' : '11px 20px', fontSize: isMobile ? 11 : 12, color: 'var(--color-text-primary)',
                borderBottom: i < rows.length - 1 ? '1px solid var(--color-border)' : 'none',
                background: rowBg, verticalAlign: 'middle', opacity: row.isFuture ? 0.45 : 1,
              }
              return (
                <tr key={i}>
                  <td style={{ ...tdBase, fontWeight: 600, color: 'var(--color-text-secondary)', fontSize: isMobile ? 10 : 11 }}>{row.dayName}</td>
                  <td style={{ ...tdBase, borderLeft: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{targetCell}</td>
                  <td style={{ ...tdBase, borderLeft: '1px solid var(--color-border)', fontWeight: actualCell !== '—' ? 500 : undefined, color: statusColors?.text ?? 'var(--color-text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{actualCell}</td>
                  <td style={{ ...tdBase, borderLeft: '1px solid var(--color-border)', textAlign: 'center', fontSize: isMobile ? 14 : 16, padding: isMobile ? '8px 4px' : '11px 16px' }}>{statusIcon}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )

  return (
    <div role="dialog" aria-modal="true" aria-label="Week summary" onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(2px)',
    }}>
      <div onClick={(e) => e.stopPropagation()}>{table}</div>
    </div>
  )
}

interface ExportRow { dayName: string; result: PlanMatchResult | null; actual: StravaActivity | null | undefined; isUnplanned: boolean; isFuture: boolean }

function buildActualLabel(result: PlanMatchResult | null, actual: StravaActivity | null | undefined, isUnplanned: boolean): string {
  if (isUnplanned && actual) {
    const distMi = actual.distance > 0 ? ` · ${(actual.distance / 1609.344).toFixed(1)}mi` : ''
    return `${actual.name}${distMi}`
  }
  if (!result && !actual) return '😴 Rest'
  if (result && result.planned.type === 'Rest' && !actual) return '😴 Rest'
  if (result && result.status === 'missed' && actual) {
    const distMi = actual.distance > 0 ? ` · ${(actual.distance / 1609.344).toFixed(1)}mi` : ''
    return `${actual.name}${distMi}`
  }
  if (result && result.status === 'missed') return '😴 Rest'
  if (!result) return '—'
  if (!actual) return '—'
  if (result.planned.type === 'Run') {
    const distMi = (actual.distance / 1609.344).toFixed(1)
    const pace = actual.average_speed > 0 ? `  ·  ${secondsToPaceString(speedToSecondsPerMile(actual.average_speed))}/mi` : ''
    return `${distMi}mi${pace}`
  }
  return actual.name
}

// ── Shared ────────────────────────────────────────────────────────────────────

const ghostBtnStyle: React.CSSProperties = {
  padding: '5px 12px', borderRadius: 'var(--radius-sm)',
  fontSize: 'var(--font-size-sm)', fontWeight: 500,
  color: 'var(--color-text-secondary)', background: 'transparent',
  border: '1px solid var(--color-border)', cursor: 'pointer',
}
