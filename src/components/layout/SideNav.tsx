import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useGoogleCalendar } from '../../hooks/useGoogleCalendar'
import { canUseShortcut } from '../../utils/shortcuts'
import type { AppMode, FeatureFlags } from '../../store/types'

const SIDEBAR_WIDTH = 256
const SIDEBAR_COLLAPSED_WIDTH = 52

export default function SideNav() {
  const isMobile = useIsMobile()
  if (isMobile) return null
  return <DesktopSidebar />
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────

function IconCalendar({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function IconGrid({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  )
}

function IconDashboard({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="3" y1="20" x2="21" y2="20" />
    </svg>
  )
}

function IconReview({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  )
}

function IconHabits({ color }: { color: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 12l3 3 5-6" />
    </svg>
  )
}

function IconTheme({ isDark }: { isDark: boolean }) {
  return isDark ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

function IconCalendarSync({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M9 16l2 2 4-4" />
    </svg>
  )
}

function IconAdmin({ color }: { color: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}

function IconSidebar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="9" y1="4" x2="9" y2="20" />
    </svg>
  )
}

// ── Admin Panel ───────────────────────────────────────────────────────────────

function AdminPanel({ left, onClose }: { left: number; onClose: () => void }) {
  const featureFlags = useAppStore((s) => s.featureFlags)
  const setFeatureFlag = useAppStore((s) => s.setFeatureFlag)

  const flags: { key: keyof FeatureFlags; label: string; description: string }[] = [
    { key: 'chatEnabled', label: 'AI Chat', description: 'Coach chat interface' },
    { key: 'runPaceEnabled', label: 'Run Pace', description: 'Target pace on planned runs' },
    { key: 'scheduledTimeEnabled', label: 'Scheduled Time', description: 'Time of day on planned activities' },
    { key: 'mikeStyle', label: 'Mike style', description: 'Turn off for the classic look' },
  ]

  return (
    <div style={{
      position: 'fixed',
      left, bottom: 12, zIndex: 100,
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 10,
      padding: '12px 14px',
      width: 220,
      boxShadow: 'var(--ms-shadow, 0 4px 20px rgba(0,0,0,0.12))',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-tertiary)', letterSpacing: '0.6px', textTransform: 'uppercase' }}>
          Feature flags
        </span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-tertiary)', padding: 2, lineHeight: 1 }}>✕</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {flags.map(({ key, label, description }) => {
          const on = key === 'mikeStyle' ? featureFlags[key] !== false : !!featureFlags[key]
          return (
          <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)' }}>{label}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>{description}</div>
            </div>
            <button
              onClick={() => setFeatureFlag(key, !on)}
              role="switch"
              aria-checked={on}
              aria-label={label}
              style={{
                width: 38, height: 22, borderRadius: 11,
                background: on ? 'var(--color-accent)' : 'var(--color-border)',
                border: 'none', cursor: 'pointer', flexShrink: 0,
                position: 'relative', transition: 'background 200ms ease',
              }}
            >
              <div style={{
                position: 'absolute', top: 3, left: on ? 19 : 3,
                width: 16, height: 16, borderRadius: '50%',
                background: 'white',
                transition: 'left 200ms ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </button>
          </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Nav items ─────────────────────────────────────────────────────────────────

const NAV_ITEMS: { mode: AppMode; label: string; Icon: React.FC<{ color: string }> }[] = [
  { mode: 'calendar',  label: 'Calendar',  Icon: IconCalendar },
  { mode: 'grid',      label: 'Grid',      Icon: IconGrid },
  { mode: 'dashboard', label: 'Dashboard', Icon: IconDashboard },
  { mode: 'review',    label: 'Review',    Icon: IconReview },
  // Race predictor is hidden for now; restore this line to bring it back.
  // { mode: 'predictor', label: 'Predictor', Icon: IconPredictor },
  { mode: 'habits',    label: 'Habits',    Icon: IconHabits },
]

// ── Desktop sidebar ───────────────────────────────────────────────────────────

/** Below this width the pages need the room, so the sidebar stays a slim rail. */
const NARROW_QUERY = '(max-width: 1099px)'

function useIsNarrow() {
  const [isNarrow, setIsNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches)
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY)
    const update = () => setIsNarrow(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return isNarrow
}

function DesktopSidebar() {
  const navigate = useNavigate()
  const appMode = useAppStore((s) => s.appMode)
  const setAppMode = useAppStore((s) => s.setAppMode)
  const user = useAppStore((s) => s.user)
  const theme = useAppStore((s) => s.theme)
  const toggleTheme = useAppStore((s) => s.toggleTheme)
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed)
  const setSidebarCollapsed = useAppStore((s) => s.setSidebarCollapsed)
  const { connected: gcalConnected, connect: connectGcal, disconnect: disconnectGcal } = useGoogleCalendar()
  const [adminOpen, setAdminOpen] = useState(false)
  const isNarrow = useIsNarrow()
  const collapsed = isNarrow || sidebarCollapsed
  const width = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH

  // 1–5 open the tabs, [ collapses or expands the panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const item = NAV_ITEMS.find((_, i) => e.key === String(i + 1))
      const toggle = e.key === '[' && !isNarrow
      if ((!item && !toggle) || !canUseShortcut(e)) return
      if (item) setAppMode(item.mode)
      else setSidebarCollapsed(!sidebarCollapsed)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isNarrow, sidebarCollapsed, setAppMode, setSidebarCollapsed])

  function handleGcal() {
    if (!gcalConnected) connectGcal()
    else if (confirm('Disconnect Google Calendar?')) disconnectGcal()
  }

  const collapseButton = !isNarrow && (
    <button
      className="sidebar-item"
      onClick={() => setSidebarCollapsed(!collapsed)}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      style={{ width: 32, height: 32, padding: 0, justifyContent: 'center', flexShrink: 0 }}
    >
      <IconSidebar />
      <Tip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} shortcut="[" />
    </button>
  )

  return (
    <nav className="sidebar" data-collapsed={collapsed} style={{ width }}>
      {/* Same height as the page header, so the two line up */}
      <div className="sidebar-top">
        {!collapsed && (
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--font-size-md)', fontWeight: 'var(--font-weight-bold)', letterSpacing: '-0.3px' }}>
            <span aria-hidden style={{ fontSize: 18 }}>🏃</span>
            Training
          </span>
        )}
        {collapsed && isNarrow ? <span aria-hidden style={{ fontSize: 18 }}>🏃</span> : collapseButton}
      </div>

      <div className="sidebar-group">
        {NAV_ITEMS.map(({ mode, label, Icon }, i) => (
          <button
            key={mode}
            className="sidebar-item sidebar-item-main"
            aria-current={appMode === mode ? 'page' : undefined}
            onClick={() => setAppMode(mode)}
            aria-label={label}
          >
            <Icon color="currentColor" />
            {collapsed ? <Tip label={label} shortcut={String(i + 1)} /> : <span>{label}</span>}
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {adminOpen && <AdminPanel left={width + 8} onClose={() => setAdminOpen(false)} />}

      <div className="sidebar-group">
        <SidebarAction
          label={gcalConnected ? 'Google Calendar' : 'Connect Google Calendar'}
          title={gcalConnected ? 'Google Calendar connected. Click to disconnect' : 'Connect Google Calendar'}
          collapsed={collapsed}
          onClick={handleGcal}
          icon={<IconCalendarSync color="currentColor" />}
          connected={gcalConnected}
        />
        <SidebarAction
          label="Feature flags"
          collapsed={collapsed}
          active={adminOpen}
          onClick={() => setAdminOpen((v) => !v)}
          icon={<IconAdmin color="currentColor" />}
        />
        <SidebarAction
          label={theme === 'light' ? 'Dark mode' : 'Light mode'}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          collapsed={collapsed}
          onClick={toggleTheme}
          icon={<IconTheme isDark={theme === 'dark'} />}
        />
        {user && (
          <SidebarAction
            label={user.username}
            title={`${user.username}: settings`}
            collapsed={collapsed}
            onClick={() => navigate('/settings')}
            icon={<span className="sidebar-avatar">{user.username[0]?.toUpperCase()}</span>}
          />
        )}
      </div>
    </nav>
  )
}

/** Name (and shortcut key, if there is one) shown beside a sidebar button on hover. */
function Tip({ label, shortcut }: { label: string; shortcut?: string }) {
  return (
    <span className="sidebar-tip" aria-hidden>
      {label}
      {shortcut && <kbd>{shortcut}</kbd>}
    </span>
  )
}

function SidebarAction({ label, title = label, icon, collapsed, active = false, connected = false, onClick }: {
  label: string
  title?: string
  icon: React.ReactNode
  collapsed: boolean
  active?: boolean
  connected?: boolean
  onClick: () => void
}) {
  return (
    <button className="sidebar-item" data-active={active} onClick={onClick} aria-label={title} title={collapsed ? undefined : title}>
      <span className="sidebar-icon">
        {icon}
        {connected && <span className="sidebar-dot" />}
      </span>
      {collapsed ? <Tip label={label} /> : <span className="sidebar-label">{label}</span>}
    </button>
  )
}
