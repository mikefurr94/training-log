import { useAppStore } from '../store/useAppStore'
import { useHabitStore } from '../store/useHabitStore'

/** Single-key shortcuts stay quiet while you're typing, or a panel or dialog is open. */
export function canUseShortcut(e: KeyboardEvent): boolean {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return false
  if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return false
  if (document.querySelector('[role="dialog"]')) return false
  const s = useAppStore.getState()
  if (s.isPanelOpen || s.isPlannedPanelOpen || s.editingKeyDate || s.editingKeyDateDefault) return false
  return !useHabitStore.getState().selectedHabitId
}
