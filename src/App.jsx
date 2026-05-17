// src/App.jsx
import { useState } from 'react'
import { useAuth } from './context/AuthContext'
import { useGoals } from './hooks/useGoals'
import Sidebar, { NAV_ITEMS } from './components/Sidebar'
import { Toast, LoadingScreen, Avatar } from './components/UI'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import MyGoalsPage from './pages/MyGoalsPage'
import { AchievementsPage, ApprovalsPage, CheckInsPage, TeamGoalsPage } from './pages/GoalPages'
import { AllGoalsPage, SharedGoalsPage, ReportsPage, AuditPage, CyclesPage } from './pages/AdminPages'

export default function App() {
  const { profile, loading: authLoading } = useAuth()
  const { goals, loading: goalsLoading, ...ops } = useGoals()
  const [page, setPage] = useState('dashboard')
  const [toast, setToast] = useState(null)

  const showToast = (msg) => setToast(msg)

  // Not logged in
  if (authLoading) return <LoadingScreen message="Authenticating..." />
  if (!profile) return <LoginPage />

  const role = profile.role
  const navItems = NAV_ITEMS[role] || []

  function renderPage() {
    if (goalsLoading) return <LoadingScreen message="Loading goals..." />
    const props = { goals, ops, showToast, setPage }
    switch (page) {
      case 'dashboard':    return <DashboardPage {...props} />
      case 'my-goals':     return <MyGoalsPage {...props} />
      case 'achievements': return <AchievementsPage {...props} />
      case 'team-goals':   return <TeamGoalsPage {...props} />
      case 'approvals':    return <ApprovalsPage {...props} />
      case 'check-ins':    return <CheckInsPage {...props} />
      case 'all-goals':    return <AllGoalsPage {...props} />
      case 'shared-goals': return <SharedGoalsPage {...props} />
      case 'reports':      return <ReportsPage {...props} />
      case 'audit':        return <AuditPage {...props} />
      case 'cycles':       return <CyclesPage {...props} />
      default:             return <DashboardPage {...props} />
    }
  }

  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} />

      <div className="main">
        {/* Top bar */}
        <header className="topbar">
          <div>
            <span className="font-semibold" style={{ fontSize: 15 }}>
              {navItems.find(n => n.key === page)?.label || 'Dashboard'}
            </span>
            <span className="text-muted" style={{ marginLeft: 8, fontSize: 12 }}>FY 2025</span>
          </div>
          <div className="flex-center gap-12">
            <div className="chip"><i className="ti ti-calendar-event" style={{ fontSize: 13 }}></i>Q2 Check-in Open</div>
            <div style={{ position: 'relative', cursor: 'pointer' }}>
            </div>
            <Avatar name={profile.name} role={profile.role} />
          </div>
        </header>

        <div className="content">{renderPage()}</div>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  )
}
