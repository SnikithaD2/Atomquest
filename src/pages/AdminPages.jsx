// src/pages/AdminPages.jsx
import { useState } from 'react'
import { computeScore, StatusBadge, THRUST_AREAS, UOM_TYPES, QUARTERS, EmptyState } from '../components/UI'
import { useAuditLog } from '../hooks/useGoals'

// ── ALL GOALS ─────────────────────────────────────────────────
export function AllGoalsPage({ goals, ops, showToast }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? goals : goals.filter(g => g.status === filter)

  async function unlockGoal(g) {
    if (!confirm(`Unlock goal "${g.title}" for editing?`)) return
    try {
      await ops.unlockGoal(g.id)
      showToast('Goal unlocked for editing')
    } catch (err) {
      showToast('Error: ' + err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">All Goals</div><div className="page-sub">{goals.length} goals across organisation</div></div>
        <div className="flex-center gap-8">
          {['all', 'draft', 'submitted', 'approved', 'rework'].map(s => (
            <button key={s} className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead><tr><th>Goal</th><th>Thrust Area</th><th>Weightage</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={5}><EmptyState icon="ti-list" title="No goals found" /></td></tr>}
            {filtered.map(g => (
              <tr key={g.id}>
                <td>
                  <div className="font-medium">{g.title}</div>
                  {g.shared_goal && <span className="badge badge-blue" style={{ fontSize: 10, marginTop: 4 }}>Shared</span>}
                </td>
                <td><span className="tag">{g.thrust_area}</span></td>
                <td>{g.weightage}%</td>
                <td><StatusBadge status={g.status} /></td>
                <td>
                  {g.status === 'approved' && (
                    <button className="btn btn-secondary btn-sm" onClick={() => unlockGoal(g)}>
                      <i className="ti ti-lock-open" style={{ fontSize: 13 }}></i>Unlock
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── SHARED GOALS ──────────────────────────────────────────────
export function SharedGoalsPage({ goals, ops, showToast }) {
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ thrustArea: '', title: '', description: '', uom: 'Numeric (Min)', target: '', defaultWeightage: '' })

  const shared = goals.filter(g => g.shared_goal)

  async function pushSharedGoal() {
    if (!form.title || !form.target || !form.defaultWeightage) return showToast('Fill all required fields')
    setSaving(true)
    try {
      await ops.pushSharedGoal(form)
      showToast('Shared goal pushed to team')
      setShowForm(false)
      setForm({ thrustArea: '', title: '', description: '', uom: 'Numeric (Min)', target: '', defaultWeightage: '' })
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Shared Goals</div><div className="page-sub">Departmental KPIs pushed to employees</div></div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}><i className="ti ti-send"></i>Push Shared Goal</button>
      </div>

      {shared.length === 0 ? (
        <div className="card"><EmptyState icon="ti-share" title="No shared goals yet" sub="Push a departmental KPI to employees" /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead><tr><th>Goal Title</th><th>Thrust Area</th><th>Target</th><th>Note</th></tr></thead>
            <tbody>
              {shared.map(g => (
                <tr key={g.id}>
                  <td className="font-medium">{g.title}</td>
                  <td><span className="tag">{g.thrust_area}</span></td>
                  <td>{g.target}</td>
                  <td className="text-xs text-muted">Recipients may adjust weightage only</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Push Shared Goal</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowForm(false)}><i className="ti ti-x"></i></button>
            </div>
            <div className="form-group">
              <label className="form-label">Thrust Area</label>
              <select className="form-input form-select" value={form.thrustArea} onChange={e => setForm(f => ({ ...f, thrustArea: e.target.value }))}>
                <option value="">Select...</option>{THRUST_AREAS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Goal Title <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}>(read-only for recipients)</span></label>
              <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">UoM</label>
                <select className="form-input form-select" value={form.uom} onChange={e => setForm(f => ({ ...f, uom: e.target.value }))}>
                  {UOM_TYPES.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Target</label>
                <input className="form-input" type="number" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Default Weightage (%)</label>
              <input className="form-input" type="number" min={10} value={form.defaultWeightage} onChange={e => setForm(f => ({ ...f, defaultWeightage: e.target.value }))} />
              <div className="form-hint">Recipients can adjust this value</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={pushSharedGoal} disabled={saving}>
                {saving ? <span className="spinner"></span> : <i className="ti ti-send"></i>}Push to All Team Members
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── REPORTS ───────────────────────────────────────────────────
export function ReportsPage({ goals }) {
  const approved = goals.filter(g => g.status === 'approved')

  function exportCSV() {
    const rows = [['Goal Title', 'Thrust Area', 'UoM', 'Target', 'Q1 Actual', 'Q2 Actual', 'Q1 Score', 'Q2 Score', 'Weightage']]
    approved.forEach(g => {
      const q1 = g.achievements?.find(a => a.quarter === 'Q1')
      const q2 = g.achievements?.find(a => a.quarter === 'Q2')
      rows.push([g.title, g.thrust_area, g.uom, g.target,
        q1?.actual ?? '', q2?.actual ?? '',
        q1 ? computeScore(g, q1).toFixed(0) + '%' : '',
        q2 ? computeScore(g, q2).toFixed(0) + '%' : '',
        g.weightage + '%'])
    })
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'achievement_report.csv'; a.click()
  }

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Reports & Analytics</div><div className="page-sub">FY2025 performance overview</div></div>
        <button className="btn btn-primary" onClick={exportCSV}><i className="ti ti-download"></i>Export CSV</button>
      </div>

      <div className="stats-grid mb-24">
        {[
          { label: 'Goals Tracked', value: approved.length },
          { label: 'Draft/Submitted', value: goals.filter(g => ['draft','submitted'].includes(g.status)).length, color: 'var(--warning)' },
          { label: 'Approved', value: goals.filter(g => g.status === 'approved').length, color: 'var(--success)' },
          { label: 'Shared Goals', value: goals.filter(g => g.shared_goal).length, color: 'var(--accent-text)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="metric-card">
            <div className="text-xs text-muted" style={{ marginBottom: 6 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: color || 'var(--text)' }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}><div className="font-semibold">Achievement Report — Planned vs Actual</div></div>
        <table className="table">
          <thead><tr><th>Goal</th><th>Thrust Area</th><th>Target</th><th>Q1 Actual</th><th>Q1 Score</th><th>Q2 Actual</th><th>Q2 Score</th><th>Weight</th></tr></thead>
          <tbody>
            {approved.length === 0 && <tr><td colSpan={8}><EmptyState icon="ti-chart-bar" title="No approved goals yet" /></td></tr>}
            {approved.map(g => {
              const q1 = g.achievements?.find(a => a.quarter === 'Q1')
              const q2 = g.achievements?.find(a => a.quarter === 'Q2')
              return (
                <tr key={g.id}>
                  <td className="font-medium" style={{ fontSize: 13 }}>{g.title}</td>
                  <td><span className="tag">{g.thrust_area}</span></td>
                  <td>{g.target}</td>
                  <td>{q1?.actual ?? <span className="text-faint">—</span>}</td>
                  <td>{q1 ? <span style={{ color: computeScore(g, q1) >= 80 ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>{computeScore(g, q1).toFixed(0)}%</span> : <span className="text-faint">—</span>}</td>
                  <td>{q2?.actual ?? <span className="text-faint">—</span>}</td>
                  <td>{q2 ? <span style={{ color: computeScore(g, q2) >= 80 ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>{computeScore(g, q2).toFixed(0)}%</span> : <span className="text-faint">—</span>}</td>
                  <td>{g.weightage}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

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
    </div>
  )
}

// ── AUDIT TRAIL ───────────────────────────────────────────────
export function AuditPage() {
  const { logs, loading } = useAuditLog()

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Audit Trail</div><div className="page-sub">All changes to goals after lock date</div></div>
      </div>
      <div className="card">
        {loading && <div className="text-sm text-muted">Loading audit log...</div>}
        {!loading && logs.length === 0 && <EmptyState icon="ti-shield-check" title="No audit entries yet" />}
        {logs.map(entry => (
          <div key={entry.id} className="audit-item">
            <div className="audit-dot"></div>
            <div style={{ flex: 1 }}>
              <div className="flex-between">
                <div className="font-medium text-sm">{entry.action}</div>
                <div className="text-xs text-muted">{entry.created_at?.slice(0, 10)}</div>
              </div>
              {entry.goals?.title && <div className="text-xs text-muted mt-4">Goal: {entry.goals.title}</div>}
              <div className="text-xs mt-4"><span className="text-muted">By:</span> {entry.by_name}</div>
              {entry.note && <div className="text-xs text-muted mt-4 italic">"{entry.note}"</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── CYCLE CONFIG ──────────────────────────────────────────────
export function CyclesPage() {
  const windows = [
    { phase: 'Goal Setting', opens: '2025-05-01', status: 'closed' },
    { phase: 'Q1 Check-in', opens: '2025-07-01', status: 'closed' },
    { phase: 'Q2 Check-in', opens: '2025-10-01', status: 'active' },
    { phase: 'Q3 Check-in', opens: '2026-01-01', status: 'upcoming' },
    { phase: 'Q4 / Annual', opens: '2026-03-01', status: 'upcoming' },
  ]

  return (
    <div>
      <div className="page-header">
        <div><div className="page-title">Cycle Configuration</div><div className="page-sub">Manage appraisal cycle windows</div></div>
        <button className="btn btn-primary"><i className="ti ti-plus"></i>New Cycle</button>
      </div>
      <div className="card mb-16">
        <div className="flex-between mb-20">
          <div className="font-semibold" style={{ fontSize: 16 }}>FY2025</div>
          <span className="badge badge-green">Active</span>
        </div>
        <table className="table">
          <thead><tr><th>Phase</th><th>Window Opens</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {windows.map((w, i) => (
              <tr key={i}>
                <td className="font-medium">{w.phase}</td>
                <td style={{ fontFamily: 'DM Mono', fontSize: 13 }}>{w.opens}</td>
                <td><StatusBadge status={w.status} /></td>
                <td>
                  {w.status === 'upcoming' && <button className="btn btn-success btn-sm"><i className="ti ti-player-play" style={{ fontSize: 12 }}></i>Open Now</button>}
                  {w.status === 'active' && <button className="btn btn-secondary btn-sm"><i className="ti ti-player-pause" style={{ fontSize: 12 }}></i>Close</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <div className="font-semibold mb-16">Escalation Rules</div>
        {[
          ['Goal not submitted within', '5 days of cycle open', 'Notify employee + manager'],
          ['Manager approval pending', '3 days after submission', 'Notify manager + HR'],
          ['Check-in not done within', '7 days of window open', 'Escalate to HR'],
        ].map(([label, trigger, action], i) => (
          <div key={i} className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div>
              <div className="font-medium text-sm">{label}</div>
              <div className="text-xs text-muted mt-4">{trigger} → {action}</div>
            </div>
            <span className="badge badge-green">Active</span>
          </div>
        ))}
      </div>
    </div>
  )
}
