// src/components/Sidebar.jsx
import { useAuth } from '../context/AuthContext'
import { Avatar } from './UI'

const NAV_ITEMS = {
  employee: [
    { key: 'dashboard', icon: 'ti-home', label: 'Dashboard' },
    { key: 'my-goals', icon: 'ti-target', label: 'My Goals' },
    { key: 'achievements', icon: 'ti-chart-bar', label: 'Achievements' },
  ],
  manager: [
    { key: 'dashboard', icon: 'ti-home', label: 'Dashboard' },
    { key: 'team-goals', icon: 'ti-users', label: 'Team Goals' },
    { key: 'approvals', icon: 'ti-clipboard-check', label: 'Approvals' },
    { key: 'check-ins', icon: 'ti-message-circle', label: 'Check-ins' },
  ],
  admin: [
    { key: 'dashboard', icon: 'ti-home', label: 'Dashboard' },
    { key: 'all-goals', icon: 'ti-list', label: 'All Goals' },
    { key: 'shared-goals', icon: 'ti-share', label: 'Shared Goals' },
    { key: 'reports', icon: 'ti-file-analytics', label: 'Reports' },
    { key: 'audit', icon: 'ti-shield-check', label: 'Audit Trail' },
    { key: 'cycles', icon: 'ti-calendar', label: 'Cycle Config' },
  ],
}

export default function Sidebar({ page, setPage }) {
  const { profile, signOut } = useAuth()
  const role = profile?.role || 'employee'
  const items = NAV_ITEMS[role] || []

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <i className="ti ti-atom" style={{ color: '#fff', fontSize: 17 }}></i>
        </div>
        <div>
          <div className="brand-name">AtomQuest</div>
          <div className="brand-sub">Goal Portal 1.0</div>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section">Navigation</div>
        {items.map(item => (
          <div
            key={item.key}
            className={`nav-item ${page === item.key ? 'active' : ''}`}
            onClick={() => setPage(item.key)}
          >
            <i className={`ti ${item.icon}`}></i>
            {item.label}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-chip">
          <Avatar name={profile.name} role={profile.role} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="user-info-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.name}</div>
            <div className="user-info-role">{profile?.dept} · {profile?.role}</div>
          </div>
        </div>
        <button
          className="btn btn-secondary btn-sm w-full"
          style={{ marginTop: 8, justifyContent: 'center' }}
          onClick={signOut}
        >
          <i className="ti ti-logout" style={{ fontSize: 14 }}></i>
          Sign Out
        </button>
      </div>
    </aside>
  )
}

export { NAV_ITEMS }
