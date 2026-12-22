import { useEffect, useMemo, useState } from 'react'
import { addDays, addWeeks, format, isToday, parseISO, startOfWeek } from 'date-fns'
import { useHabitStore } from '../../store/useHabitStore'
import { useIsMobile } from '../../hooks/useIsMobile'
import { currentStreak, habitColor } from '../../utils/habitUtils'
import type { HabitDefinition } from '../../store/habitTypes'
import { HabitWeekNav } from './HabitControls'
import HabitCheckbox from './HabitCheckbox'
import AddHabitModal from './AddHabitModal'

const toKey = (d: Date) => format(d, 'yyyy-MM-dd')
const GRID_COLUMNS = 'minmax(220px, 2fr) repeat(7, minmax(44px, 1fr)) 112px'

const cardStyle: React.CSSProperties = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-sm)',
  overflow: 'hidden',
}

export default function HabitWeekView() {
  const habits = useHabitStore((s) => s.habits)
  const counts = useHabitStore((s) => s.habitCounts)
  const toggle = useHabitStore((s) => s.toggleHabitCompletion)
  const openHabit = useHabitStore((s) => s.setSelectedHabitId)
  const addHabit = useHabitStore((s) => s.addHabit)
  const anchorDate = useHabitStore((s) => s.habitAnchor)
  const setAnchor = useHabitStore((s) => s.setHabitAnchor)
  const isMobile = useIsMobile()
  const [showArchived, setShowArchived] = useState(false)
  const [showAdd, setShowAdd] = useState(false)

  const weekStart = startOfWeek(parseISO(anchorDate), { weekStartsOn: 1 })
  const weekKey = toKey(weekStart)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const todayKey = toKey(new Date())
  const isCurrentWeek = days.some((d) => isToday(d))

  const sorted = useMemo(() => [...habits].sort((a, b) => a.order - b.order), [habits])
  const daily = sorted.filter((h) => !h.archived && h.frequency !== 'weekly')
  const weekly = sorted.filter((h) => !h.archived && h.frequency === 'weekly')
  const archived = sorted.filter((h) => h.archived)

  const isDone = (h: HabitDefinition, key: string) => (counts[key]?.[h.id] ?? 0) >= (h.dailyTarget ?? 1)
  const weekCount = (h: HabitDefinition) => days.filter((d) => isDone(h, toKey(d))).length

  // ← / → move between weeks
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement).closest?.('input, textarea')) return
      if (useHabitStore.getState().selectedHabitId) return
      setAnchor(addWeeks(parseISO(anchorDate), e.key === 'ArrowRight' ? 1 : -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anchorDate, setAnchor])

  const handleAdd = (name: string, emoji: string, frequency: 'daily' | 'weekly') => {
    const order = habits.reduce((max, h) => Math.max(max, h.order), -1) + 1
    addHabit({ id: `habit-${Date.now()}`, name, emoji, order, frequency })
    setShowAdd(false)
  }

  const check = (h: HabitDefinition, key: string, when: string, disabled = false) => (
    <HabitCheckbox
      count={counts[key]?.[h.id] ?? 0}
      target={h.dailyTarget ?? 1}
      onToggle={() => toggle(key, h.id, h.dailyTarget ?? 1)}
      color={habitColor(h)}
      label={`${h.name}, ${when}`}
      disabled={disabled}
    />
  )

  const name = (h: HabitDefinition) => (
    <HabitName habit={h} streak={currentStreak(h, counts)} onClick={() => openHabit(h.id)} />
  )

  // Weekly habits can be ticked any time in a week that has started
  const weekIsFuture = weekKey > todayKey

  return (
    <>
      {isMobile && <HabitWeekNav spread />}

      {daily.length + weekly.length === 0 ? (
        <div style={{
          padding: '48px 24px', textAlign: 'center',
          border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)',
        }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🌱</div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>No habits yet</div>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 16 }}>Start with one small thing you can do daily.</p>
          <AddButton onClick={() => setShowAdd(true)} />
        </div>
      ) : (
        <>
          {!isMobile && (
            <Stats
              todayDone={daily.filter((h) => isDone(h, todayKey)).length}
              todayTotal={daily.length}
              weekDone={
                daily.reduce((n, h) => n + Math.min(weekCount(h), h.weeklyGoal ?? 7), 0) +
                weekly.filter((h) => isDone(h, weekKey)).length
              }
              weekTotal={daily.reduce((n, h) => n + (h.weeklyGoal ?? 7), 0) + weekly.length}
              weekLabel={isCurrentWeek ? 'This week' : `Week of ${format(weekStart, 'MMM d')}`}
              best={daily
                .map((h) => ({ habit: h, streak: currentStreak(h, counts) }))
                .reduce<{ habit: HabitDefinition; streak: number } | null>(
                  (a, b) => (b.streak > (a?.streak ?? 0) ? b : a), null)}
            />
          )}

          {daily.length > 0 && (
            <section>
              <SectionTitle title="Daily" action={<AddButton onClick={() => setShowAdd(true)} />} />
              {isMobile ? (
                <MobileDays key={weekKey} days={days} habits={daily} isDone={isDone} name={name} check={check} />
              ) : (
                <div style={cardStyle}>
                  <div style={{ display: 'grid', gridTemplateColumns: GRID_COLUMNS }}>
                    <div />
                    {days.map((day) => <DayHeading key={toKey(day)} day={day} />)}
                    <div />
                  </div>
                  {daily.map((h) => {
                    const goal = h.weeklyGoal ?? 7
                    const n = weekCount(h)
                    return (
                      <div key={h.id} className="habit-row" style={{
                        display: 'grid', gridTemplateColumns: GRID_COLUMNS,
                        borderTop: '1px solid var(--color-border-light)',
                      }}>
                        {name(h)}
                        {days.map((day) => (
                          <div key={toKey(day)} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: isToday(day) ? 'var(--color-today-bg)' : undefined,
                          }}>
                            {check(h, toKey(day), format(day, 'EEE MMM d'), toKey(day) > todayKey)}
                          </div>
                        ))}
                        <Progress value={n} goal={goal} color={habitColor(h)} />
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {weekly.length > 0 && (
            <section>
              <SectionTitle
                title="Once a week"
                action={daily.length === 0 ? <AddButton onClick={() => setShowAdd(true)} /> : undefined}
              />
              <div style={cardStyle}>
                {weekly.map((h, i) => (
                  <div key={h.id} className="habit-row" style={{
                    display: 'flex', alignItems: 'center', paddingRight: isMobile ? 10 : 38,
                    borderTop: i > 0 ? '1px solid var(--color-border-light)' : undefined,
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>{name(h)}</div>
                    {check(h, weekKey, `week of ${format(weekStart, 'MMM d')}`, weekIsFuture)}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {archived.length > 0 && (
        <section>
          <button
            onClick={() => setShowArchived((v) => !v)}
            aria-expanded={showArchived}
            style={{
              padding: '4px 0', fontSize: 'var(--font-size-sm)', fontWeight: 500,
              color: 'var(--color-text-tertiary)',
            }}
          >
            {showArchived ? 'Hide' : 'Show'} archived ({archived.length})
          </button>
          {showArchived && (
            <div style={{ ...cardStyle, marginTop: 8, opacity: 0.7 }}>
              {archived.map((h) => (
                <div key={h.id} className="habit-row">
                  <HabitName habit={h} streak={0} onClick={() => openHabit(h.id)} />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {showAdd && <AddHabitModal onAdd={handleAdd} onCancel={() => setShowAdd(false)} />}
    </>
  )
}

// ── Pieces ───────────────────────────────────────────────────────────────────

function HabitName({ habit, streak, onClick }: { habit: HabitDefinition; streak: number; onClick: () => void }) {
  const unit = habit.frequency === 'weekly' ? 'week' : 'day'
  return (
    <button className="habit-name" onClick={onClick} title={`Edit ${habit.name}`} style={{
      position: 'relative', width: '100%', minWidth: 0, minHeight: 56, padding: '8px 12px 8px 16px',
      display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
    }}>
      <span style={{
        width: 32, height: 32, flexShrink: 0, borderRadius: 'var(--radius-md)', fontSize: 17,
        background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>{habit.emoji}</span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{
          display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          fontSize: 'var(--font-size-base)', fontWeight: 500, color: 'var(--color-text-primary)',
        }}>{habit.name}</span>
        {streak > 1 && (
          <span style={{ display: 'block', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
            {streak} {unit} streak
          </span>
        )}
      </span>
      <span className="habit-edit" aria-hidden style={{
        position: 'absolute', right: 2, top: '50%', transform: 'translateY(-50%)',
        color: 'var(--color-text-tertiary)', fontSize: 14, lineHeight: 1,
      }}>⋯</span>
    </button>
  )
}

function DayHeading({ day }: { day: Date }) {
  const today = isToday(day)
  return (
    <div style={{
      padding: '12px 0 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
      background: today ? 'var(--color-today-bg)' : undefined,
    }}>
      <span style={{
        fontSize: 'var(--font-size-xs)', fontWeight: 500,
        color: today ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
      }}>{format(day, 'EEE')}</span>
      <DayNumber day={day} filled={today} />
    </div>
  )
}

function DayNumber({ day, filled }: { day: Date; filled: boolean }) {
  return (
    <span style={{
      width: 26, height: 26, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 'var(--font-size-sm)', fontWeight: 600, fontVariantNumeric: 'tabular-nums',
      background: filled ? 'var(--color-accent)' : undefined,
      color: filled ? '#fff' : 'var(--color-text-primary)',
    }}>{format(day, 'd')}</span>
  )
}

function Progress({ value, goal, color }: { value: number; goal: number; color: string }) {
  const met = value >= goal
  return (
    <div style={{ padding: '0 20px 0 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
      <span style={{
        fontSize: 'var(--font-size-xs)', fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums',
        color: met ? 'var(--color-habit-done)' : 'var(--color-text-secondary)',
      }}>{value}/{goal}</span>
      <Bar ratio={value / goal} color={met ? 'var(--color-habit-done)' : color} />
    </div>
  )
}

function Bar({ ratio, color = 'var(--color-accent)' }: { ratio: number; color?: string }) {
  return (
    <div style={{ height: 4, borderRadius: 'var(--radius-full)', background: 'var(--color-border)', overflow: 'hidden' }}>
      <div style={{
        width: `${Math.min(ratio, 1) * 100}%`, height: '100%', borderRadius: 'inherit',
        background: color, transition: 'width var(--transition-slow)',
      }} />
    </div>
  )
}

function Stats({ todayDone, todayTotal, weekDone, weekTotal, weekLabel, best }: {
  todayDone: number
  todayTotal: number
  weekDone: number
  weekTotal: number
  weekLabel: string
  best: { habit: HabitDefinition; streak: number } | null
}) {
  const ratio = (a: number, b: number) => (b ? a / b : 0)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 8 }}>
      <Stat label="Today" value={`${todayDone}`} unit={`of ${todayTotal} done`}>
        <Bar ratio={ratio(todayDone, todayTotal)} />
      </Stat>
      <Stat label={weekLabel} value={`${Math.round(ratio(weekDone, weekTotal) * 100)}%`} unit="of weekly goals">
        <Bar ratio={ratio(weekDone, weekTotal)} />
      </Stat>
      <Stat label="Top streak" value={`${best?.streak ?? 0}`} unit={best?.streak === 1 ? 'day' : 'days'}>
        <span style={{
          fontSize: 'var(--font-size-xs)', lineHeight: 1, color: 'var(--color-text-tertiary)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{best ? `${best.habit.emoji} ${best.habit.name}` : 'Tick something to start one'}</span>
      </Stat>
    </div>
  )
}

function Stat({ label, value, unit, children }: { label: string; value: string; unit: string; children: React.ReactNode }) {
  return (
    <div style={{ ...cardStyle, padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <span style={{
        fontSize: 'var(--font-size-xs)', fontWeight: 500, letterSpacing: '0.06em',
        textTransform: 'uppercase', color: 'var(--color-text-tertiary)',
      }}>{label}</span>
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, whiteSpace: 'nowrap' }}>
        <span style={{
          fontSize: 'var(--font-size-2xl)', fontWeight: 700, lineHeight: 1.1,
          letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums',
        }}>{value}</span>
        <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>{unit}</span>
      </span>
      <div style={{ marginTop: 'auto', height: 12, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  )
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, marginBottom: 8 }}>
      <h2 style={{ fontSize: 'var(--font-size-md)', fontWeight: 600, letterSpacing: '-0.2px' }}>{title}</h2>
      {action}
    </div>
  )
}

function AddButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      height: 32, padding: '0 12px', borderRadius: 'var(--radius-md)',
      fontSize: 'var(--font-size-sm)', fontWeight: 600,
      color: 'var(--color-accent)', background: 'var(--color-accent-light)',
    }}>+ Add habit</button>
  )
}

// ── Mobile: pick a day, then tick its list ───────────────────────────────────

function MobileDays({ days, habits, isDone, name, check }: {
  days: Date[]
  habits: HabitDefinition[]
  isDone: (h: HabitDefinition, key: string) => boolean
  name: (h: HabitDefinition) => React.ReactNode
  check: (h: HabitDefinition, key: string, when: string) => React.ReactNode
}) {
  const [picked, setPicked] = useState(() => days.find((d) => isToday(d)) ?? days[0])
  const key = toKey(picked)
  const todayKey = toKey(new Date())
  const future = key > todayKey
  const done = habits.filter((h) => isDone(h, key)).length

  return (
    <div style={cardStyle}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', padding: '10px 8px' }}>
        {days.map((day) => {
          const dayKey = toKey(day)
          const selected = dayKey === key
          const ratio = habits.filter((h) => isDone(h, dayKey)).length / habits.length
          return (
            <button
              key={dayKey}
              onClick={() => setPicked(day)}
              disabled={dayKey > todayKey}
              aria-pressed={selected}
              aria-label={format(day, 'EEEE MMM d')}
              style={{
                minWidth: 0, padding: '4px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                opacity: dayKey > todayKey ? 0.4 : 1,
              }}
            >
              <span style={{
                fontSize: 'var(--font-size-xs)', fontWeight: 500,
                color: isToday(day) ? 'var(--color-accent)' : 'var(--color-text-tertiary)',
              }}>{format(day, 'EEE')}</span>
              <DayNumber day={day} filled={selected} />
              <span style={{ width: 22 }}>
                <Bar ratio={ratio} color={ratio === 1 ? 'var(--color-habit-done)' : undefined} />
              </span>
            </button>
          )
        })}
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', padding: '10px 16px',
        borderTop: '1px solid var(--color-border)', background: 'var(--color-bg)',
        fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)',
      }}>
        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
          {isToday(picked) ? 'Today' : format(picked, 'EEEE')}
        </span>
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>{future ? 'Not started' : `${done} of ${habits.length} done`}</span>
      </div>
      {!future && habits.map((h, i) => (
        <div key={`${key}-${h.id}`} className="habit-row" style={{
          display: 'flex', alignItems: 'center', paddingRight: 10,
          borderTop: i > 0 ? '1px solid var(--color-border-light)' : undefined,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>{name(h)}</div>
          {check(h, key, format(picked, 'EEE MMM d'))}
        </div>
      ))}
    </div>
  )
}
