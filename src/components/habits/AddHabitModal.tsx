import { useEffect, useState } from 'react'
import EmojiPickerPopover from './EmojiPickerPopover'

export default function AddHabitModal({ onAdd, onCancel }: {
  onAdd: (name: string, emoji: string, frequency: 'daily' | 'weekly') => void
  onCancel: () => void
}) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('✅')
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    onAdd(name.trim(), emoji, frequency)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onCancel}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.35)',
          zIndex: 200,
        }}
      />
      {/* Modal */}
      <div role="dialog" aria-modal="true" aria-label="New habit" style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 201,
        width: 340, maxWidth: 'calc(100vw - 32px)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--ms-shadow, 0 20px 60px rgba(0,0,0,0.15))',
        padding: 20,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: 16,
        }}>
          <span style={{
            fontSize: 'var(--font-size-base)', fontWeight: 700,
            color: 'var(--color-text-primary)',
          }}>
            New habit
          </span>
          <button onClick={onCancel} aria-label="Close" style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 18, color: 'var(--color-text-tertiary)', padding: 0, lineHeight: 1,
          }}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={{
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <EmojiPickerPopover
              emoji={emoji}
              onChange={setEmoji}
              size={48}
              pickerSide="bottom"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Habit name"
              autoFocus
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)', background: 'var(--color-bg)',
                fontSize: 'var(--font-size-sm)', color: 'var(--color-text-primary)',
                fontFamily: 'inherit',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: 0, borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
            {(['daily', 'weekly'] as const).map((f) => (
              <button
                key={f}
                className="ms-choice"
                data-on={frequency === f}
                type="button"
                onClick={() => setFrequency(f)}
                style={{
                  flex: 1, padding: '6px 8px',
                  fontSize: 'var(--font-size-xs)', fontWeight: 600,
                  border: 'none', cursor: 'pointer',
                  borderRight: f === 'daily' ? '1px solid var(--color-border)' : 'none',
                  background: frequency === f ? 'var(--color-accent)' : 'var(--color-bg)',
                  color: frequency === f ? '#fff' : 'var(--color-text-secondary)',
                }}
              >
                {f === 'daily' ? 'Daily' : 'Weekly'}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="ms-btn ms-btn-ghost" onClick={onCancel} style={{
              padding: '6px 14px', borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)', background: 'var(--color-bg)',
              fontSize: 'var(--font-size-sm)', fontWeight: 600,
              color: 'var(--color-text-secondary)', cursor: 'pointer',
            }}>Cancel</button>
            <button type="submit" className="ms-btn ms-btn-primary" disabled={!name.trim()} style={{
              padding: '6px 14px', borderRadius: 'var(--radius-sm)',
              border: 'none', background: 'var(--color-accent)',
              fontSize: 'var(--font-size-sm)', fontWeight: 600,
              color: '#fff', cursor: name.trim() ? 'pointer' : 'default',
              opacity: name.trim() ? 1 : 0.5,
            }}>Add habit</button>
          </div>
        </form>
      </div>
    </>
  )
}
