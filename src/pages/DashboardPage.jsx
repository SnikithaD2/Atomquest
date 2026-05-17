// src/pages/DashboardPage.jsx
import { useAuth } from '../context/AuthContext'
import { computeScore, StatusBadge, THRUST_AREAS } from '../components/UI'

const CYCLE_STEPS = [
  { label: 'Goal Setting', period: '1 May', status: 'done' },
  { label: 'Q1 Check-in', period: 'July', status: 'done' },
  { label: 'Q2 Check-in', period: 'October', status: 'active' },
  { label: 'Q3 Check-in', period: 'January', status: 'upcoming' },
  { label: 'Q4 / Annual', period: 'Mar–Apr', status: 'upcoming' },
]

export default function DashboardPage({ goals, setPage }) {
  const { profile } = useAuth()
  const role = profile?.role

  if (role === 'employee') return <EmployeeDashboard goals={goals} profile={profile} setPage={setPage} />
  if (role === 'manager') return <ManagerDashboard goals={goals} profile={profile} />
  return <AdminDashboard goals={goals} />
}

function EmployeeDashboard({ goals, profile, setPage }) {
  const myGoals = goals.filter(g => g.employee_id === profile?.id)
  const approved = myGoals.filter(g => g.status === 'approved').length
  const totalWeight = myGoals.reduce((s, g) => s + g.weightage, 0)
  const q2complete = myGoals.filter(g => g.achievements?.some(a => a.quarter === 'Q2')).length

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Welcome back, {profile?.name?.split(' ')[0]}</div>
          <div className="page-sub">FY2025 · Q2 Check-in period is open</div>
        </div>
        <button className="btn btn-primary" onClick={() => setPage('my-goals')}>
          <i className="ti ti-plus"></i>Add Goal
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Goals', value: myGoals.length, sub: 'Max 8 allowed' },
          { label: 'Approved', value: approved, sub: `of ${myGoals.length} goals`, color: 'var(--success)' },
          { label: 'Total Weightage', value: `${totalWeight}%`, sub: 'Target: 100%', color: totalWeight === 100 ? 'var(--success)' : 'var(--danger)' },
          { label: 'Q2 Updates', value: `${q2complete}/${myGoals.length}`, sub: 'goals updated' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="metric-card">
            <div className="text-xs text-muted" style={{ marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: color || 'var(--text)' }}>{value}</div>
            <div className="text-xs text-muted mt-4">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ gap: 20 }}>
        <div className="card">
          <div className="flex-between mb-16">
            <div className="font-semibold">My Goals</div>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage('my-goals')}>View all</button>
          </div>
          {myGoals.length === 0 && <div className="text-sm text-muted">No goals yet — add your first goal!</div>}
          {myGoals.slice(0, 4).map(g => (
            <div key={g.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div className="font-medium" style={{ fontSize: 13.5 }}>{g.title}</div>
                <div className="text-xs text-muted mt-4">{g.thrust_area} · {g.weightage}%</div>
              </div>
              <StatusBadge status={g.status} />
            </div>
          ))}
        </div>

        <div className="card">
          <div className="font-semibold mb-16">FY2025 Cycle Timeline</div>
          {CYCLE_STEPS.map((s, i) => (
            <div key={i} className="flex-center gap-12" style={{ padding: '8px 0' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                background: s.status === 'done' ? 'var(--success)' : s.status === 'active' ? 'var(--accent)' : 'var(--border-md)' }}></div>
              <div className="flex-between" style={{ flex: 1 }}>
                <span className="font-medium" style={{ fontSize: 13, color: s.status === 'upcoming' ? 'var(--text-faint)' : 'var(--text)' }}>{s.label}</span>
                <span className="text-xs text-muted">{s.period}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ManagerDashboard({ goals, profile }) {
  const pending = goals.filter(g => g.status === 'submitted').length
  const approved = goals.filter(g => g.status === 'approved').length

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Manager Dashboard</div>
          <div className="page-sub">Engineering team</div>
        </div>
      </div>
      <div className="stats-grid stats-grid-3">
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Team Goals</div><div style={{ fontSize: 28, fontWeight: 700 }}>{goals.length}</div></div>
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Pending Approvals</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--warning)' }}>{pending}</div></div>
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Approved</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{approved}</div></div>
      </div>
      <div className="card">
        <div className="font-semibold mb-16">Team Goals Overview</div>
        {goals.length === 0 && <div className="text-sm text-muted">No team goals found.</div>}
        {goals.slice(0, 8).map(g => (
          <div key={g.id} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <div className="font-medium" style={{ fontSize: 13.5 }}>{g.title}</div>
              <div className="text-xs text-muted mt-4">{g.thrust_area} · {g.weightage}%</div>
            </div>
            <StatusBadge status={g.status} />
          </div>
        ))}
      </div>
    </div>
  )
}

function AdminDashboard({ goals }) {
  const approved = goals.filter(g => g.status === 'approved').length
  const submitted = goals.filter(g => g.status === 'submitted').length

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Admin Dashboard</div>
          <div className="page-sub">Organisation overview · FY2025</div>
        </div>
      </div>
      <div className="stats-grid">
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Total Goals</div><div style={{ fontSize: 28, fontWeight: 700 }}>{goals.length}</div></div>
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Submitted</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--warning)' }}>{submitted}</div></div>
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Approved</div><div style={{ fontSize: 28, fontWeight: 700, color: 'var(--success)' }}>{approved}</div></div>
        <div className="metric-card"><div className="text-xs text-muted" style={{ marginBottom: 6 }}>Shared Goals</div><div style={{ fontSize: 28, fontWeight: 700 }}>{goals.filter(g => g.shared_goal).length}</div></div>
      </div>
      <div className="grid-2" style={{ gap: 20 }}>
        <div className="card">
          <div className="font-semibold mb-16">Goals by Thrust Area</div>
          {THRUST_AREAS.map(ta => {
            const count = goals.filter(g => g.thrust_area === ta).length
            if (!count) return null
            return (
              <div key={ta} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span className="text-sm">{ta}</span>
                <div className="flex-center gap-10">
                  <div className="progress-bar" style={{ width: 80 }}>
                    <div className="progress-fill" style={{ width: `${(count / goals.length) * 100}%`, background: 'var(--accent)' }}></div>
                  </div>
                  <span className="tag">{count}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="card">
          <div className="font-semibold mb-16">Status Breakdown</div>
          {['draft','submitted','approved','rework'].map(status => {
            const count = goals.filter(g => g.status === status).length
            return (
              <div key={status} className="flex-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <StatusBadge status={status} />
                <span className="font-semibold">{count}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
