import { useMikeStyle } from '../../hooks/useMikeStyle'
import { STATUS_ICONS } from '../../utils/planningUtils'
import type { PlanStatus } from '../../store/types'

const GLYPHS: Record<PlanStatus, string> = { completed: '✓', partial: '–', missed: '✕', unplanned: '' }

/** Emoji in the classic look, a small muted glyph in Mike style. */
export default function StatusIcon({ status }: { status: PlanStatus }) {
  const mike = useMikeStyle()
  if (!mike) return <>{STATUS_ICONS[status]}</>
  if (!GLYPHS[status]) return null
  return <span className="ms-status" data-status={status} role="img" aria-label={status}>{GLYPHS[status]}</span>
}
