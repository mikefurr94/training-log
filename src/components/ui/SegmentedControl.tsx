import { useId } from 'react'
import { motion } from 'framer-motion'
import { useMikeStyle } from '../../hooks/useMikeStyle'

interface Props<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  fullWidth?: boolean
}

export default function SegmentedControl<T extends string>({ label, options, value, onChange, fullWidth = false }: Props<T>) {
  const mike = useMikeStyle()
  const thumbId = useId()

  return (
    <div role="group" aria-label={label} className="ms-segments" style={{
      display: 'flex', gap: 1, padding: 3, flexShrink: 0,
      background: fullWidth ? 'var(--color-surface)' : 'var(--color-bg)',
      border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
    }}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button key={option.value} onClick={() => onChange(option.value)} aria-pressed={active} style={{
            flex: fullWidth ? 1 : undefined, padding: '5px 12px', borderRadius: 7,
            fontSize: 'var(--font-size-sm)', whiteSpace: 'nowrap',
            fontWeight: active ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
            color: active ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
            background: active ? 'var(--color-accent)' : 'transparent',
            transition: 'all var(--transition-fast)',
          }}>
            {mike && active && (
              <motion.span layoutId={thumbId} className="ms-segment-thumb" transition={{ type: 'spring', duration: 0.25, bounce: 0.1 }} />
            )}
            {mike ? <span className="ms-segment-label">{option.label}</span> : option.label}
          </button>
        )
      })}
    </div>
  )
}
