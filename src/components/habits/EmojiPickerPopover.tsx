import { useState, useRef, useEffect } from 'react'

const EMOJIS = [
  '📓', '🧘', '🤸', '💊', '🥤', '💧', '🛌', '📚', '🏃', '🏋️', '🚶', '🚴',
  '🥗', '🍎', '🦷', '🧴', '☀️', '🌙', '📵', '🚭', '🎸', '✍️', '🧹', '✅',
]

interface Props {
  emoji: string
  onChange: (emoji: string) => void
  size?: number
  pickerSide?: 'bottom' | 'top'
}

export default function EmojiPickerPopover({ emoji, onChange, size = 40, pickerSide = 'bottom' }: Props) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const pick = (value: string) => {
    onChange(value)
    setOpen(false)
  }

  return (
    <div ref={containerRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Change emoji"
        style={{
          width: size, height: size, borderRadius: 'var(--radius-md)',
          background: open ? 'var(--color-border)' : 'var(--color-bg)',
          border: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: Math.round(size * 0.55), cursor: 'pointer',
        }}
      >
        {emoji}
      </button>
      {open && (
        <div style={{
          position: 'absolute', left: 0, zIndex: 1000, width: 236, padding: 8,
          display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 2,
          background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)',
          ...(pickerSide === 'top' ? { bottom: size + 4 } : { top: size + 4 }),
        }}>
          {EMOJIS.map((e) => (
            <button key={e} type="button" onClick={() => pick(e)} style={{ fontSize: 20, padding: 4 }}>{e}</button>
          ))}
          <input
            aria-label="Custom emoji"
            placeholder="Or type any emoji"
            onChange={(e) => { const v = e.target.value.trim(); if (v) pick(v) }}
            style={{
              gridColumn: '1 / -1', marginTop: 4, padding: '6px 8px',
              border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)',
              background: 'var(--color-bg)', color: 'var(--color-text-primary)',
            }}
          />
        </div>
      )}
    </div>
  )
}
