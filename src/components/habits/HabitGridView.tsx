import { useMemo } from 'react'
import { addDays, eachWeekOfInterval, endOfYear, format, getMonth, startOfWeek, startOfYear, subWeeks } from 'date-fns'
import { useHabitStore } from '../../store/useHabitStore'
import { useIsMobile } from '../../hooks/useIsMobile'
import { currentStreak, habitColor } from '../../utils/habitUtils'

const DAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', '']
const MOBILE_WEEKS = 18

export default function HabitGridView() {
  const habits = useHabitStore((s) => s.habits)
  const counts = useHabitStore((s) => s.habitCounts)
  const openHabit = useHabitStore((s) => s.setSelectedHabitId)
  const isMobile = useIsMobile()
  const today = useMemo(() => new Date(), [])

  // Desktop: this calendar year. Mobile: recent weeks, so squares stay readable.
  const weeks = useMemo(() => {
    const thisWeek = startOfWeek(today, { weekStartsOn: 1 })
    return isMobile
      ? Array.from({ length: MOBILE_WEEKS }, (_, i) => subWeeks(thisWeek, MOBILE_WEEKS - 1 - i))
      : eachWeekOfInterval({ start: startOfYear(today), end: endOfYear(today) }, { weekStartsOn: 1 })
  }, [today, isMobile])

  const active = habits.filter((h) => !h.archived).sort((a, b) => a.order - b.order)

  if (active.length === 0) {
    return (
      <div style={{
        padding: 48, textAlign: 'center', color: 'var(--color-text-secondary)',
        border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)',
      }}>No habits yet. Add one from the Week view.</div>
    )
  }

  return (
    <>
      {active.map((habit) => {
        const weekly = habit.frequency === 'weekly'
        const target = habit.dailyTarget ?? 1
        const isDone = (d: Date) => (counts[format(d, 'yyyy-MM-dd')]?.[habit.id] ?? 0) >= target
        const inRange = (d: Date) => isMobile || weekly || d.getFullYear() === today.getFullYear()
        const rows = weekly ? 1 : 7
        const total = weeks.reduce((n, week) =>
          n + Array.from({ length: rows }, (_, i) => addDays(week, i))
            .filter((d) => d <= today && inRange(d) && isDone(d)).length, 0)
        const streak = currentStreak(habit, counts)
        const unit = weekly ? 'week' : 'day'

        return (
          <section key={habit.id} style={{
            padding: isMobile ? 16 : 20, background: 'var(--color-surface)',
            border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
              <button className="habit-name" onClick={() => openHabit(habit.id)} title={`Edit ${habit.name}`} style={{
                display: 'flex', alignItems: 'center', gap: 8, minWidth: 0,
                fontSize: 'var(--font-size-base)', fontWeight: 600, color: 'var(--color-text-primary)',
              }}>
                <span style={{ fontSize: 17 }}>{habit.emoji}</span>{habit.name}
              </button>
              <span style={{
                fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)',
                fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
              }}>
                {total} {unit}{total === 1 ? '' : 's'}{streak > 1 && ` · ${streak} ${unit} streak`}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: `28px repeat(${weeks.length}, minmax(0, 1fr))`, gap: 3 }}>
              <span />
              {weeks.map((week, i) => {
                const newMonth = i === 0 || getMonth(week) !== getMonth(weeks[i - 1])
                // The first column can belong to last month's tail; skip it if the next label is adjacent
                const crowded = i === 0 && getMonth(weeks[1]) !== getMonth(week)
                return (
                  <span key={+week} style={{
                    height: 16, overflow: 'visible', whiteSpace: 'nowrap',
                    fontSize: 10, color: 'var(--color-text-tertiary)',
                  }}>{newMonth && !crowded ? format(week, 'MMM') : ''}</span>
                )
              })}
              {Array.from({ length: rows }, (_, row) => [
                <span key={`label-${row}`} style={{
                  fontSize: 10, lineHeight: 1, alignSelf: 'center', color: 'var(--color-text-tertiary)',
                }}>{weekly ? '' : DAY_LABELS[row]}</span>,
                ...weeks.map((week) => {
                  const day = addDays(week, row)
                  const past = day <= today
                  const done = past && isDone(day)
                  return (
                    <span
                      key={+day}
                      title={`${weekly ? 'Week of ' : ''}${format(day, 'MMM d')}${done ? ', done' : ''}`}
                      style={{
                        aspectRatio: '1', borderRadius: 3,
                        visibility: inRange(day) ? undefined : 'hidden',
                        background: done ? habitColor(habit) : 'var(--color-border)',
                        opacity: done ? 1 : past ? 0.7 : 0.25,
                      }}
                    />
                  )
                }),
              ])}
            </div>
          </section>
        )
      })}
    </>
  )
}
