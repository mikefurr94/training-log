import { useAppStore } from '../store/useAppStore'

/**
 * Whether the "Mike style" look is on (the default). Turning the flag off
 * gives back the classic look: every rule in mike-style.css hangs off the
 * data-style attribute that App sets from this.
 */
export function useMikeStyle(): boolean {
  return useAppStore((s) => s.featureFlags.mikeStyle !== false)
}
