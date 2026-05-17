// src/pages/AchievementsPage.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { computeScore, StatusBadge, QUARTERS, EmptyState } from '../components/UI'

export function AchievementsPage({ goals, ops, showToast }) {
  const { profile } = useAuth()
  const [activeQ, setActiveQ] = useState('Q2')
  const [editingGoal, setEditingGoal] = useState(null)
  const [form, setForm] = useState({ actual: '', status: 'On Track', comment: '' })
  const [saving, setSaving] = useState(false)

  const myGoals = goals.filter(g => g.employee_id === profile?.id && g.status === 'approved')

  function getAchievement(g, q) {
    return g.achievements?.find(a => a.quarter === q)
  }

  function openUpdate(g) {
    const ach = getAchievement(g, activeQ)
    setEditingGoal(g)
    setForm({ actual: ach?.actual ?? '', status: ach?.status ?? 'On Track', comment: ach?.comment ?? '' })
  }

  async function saveUpdate() {
    if (form.actual === '') return showToast('Please enter actual achievement')
    setSaving(true)
    try {
      await ops.saveAchievement(editingGoal.id, activeQ, form.actual, form.status, form.comment)
      showToast(`${activeQ} achievement saved`)
      setEditingGoal(null)
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Achievement Tracking</div>
        <div className="flex-center gap-8">
          {QUARTERS.map(q => (
            <button key={q} className={`btn btn-sm ${activeQ === q ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveQ(q)}>{q}</button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead><tr>
            <th>Goal</th><th>UoM</th><th>Target</th><th>{activeQ} Actual</th><th>Score</th><th>Status</th><th>Action</th>
          </tr></thead>
          <tbody>
            {myGoals.length === 0 && (
              <tr><td colSpan={7}><EmptyState icon="ti-lock" title="No approved goals yet" /></td></tr>
            )}
            {myGoals.map(g => {
              const ach = getAchievement(g, activeQ)
              const score = ach ? computeScore(g, ach) : null
              return (
                <tr key={g.id}>
                  <td>
                    <div className="font-medium" style={{ fontSize: 13.5 }}>{g.title}</div>
                    <div className="text-xs text-muted mt-4">{g.thrust_area}</div>
                  </td>
                  <td className="text-sm text-muted">{g.uom}</td>
                  <td className="font-medium">{g.target}</td>
                  <td className="font-semibold" style={{ color: ach ? 'var(--text)' : 'var(--text-faint)' }}>{ach?.actual ?? '—'}</td>
                  <td>
                    {score !== null ? (
                      <div>
                        <div className="font-semibold" style={{ color: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)' }}>{score.toFixed(0)}%</div>
                        <div className="progress-bar" style={{ width: 60, marginTop: 4 }}>
                          <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)' }}></div>
                        </div>
                      </div>
                    ) : <span className="text-faint">—</span>}
                  </td>
                  <td>{ach ? <StatusBadge status={ach.status} /> : <span className="text-faint text-sm">Not updated</span>}</td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => openUpdate(g)}>{ach ? 'Update' : 'Add'}</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {editingGoal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditingGoal(null)}>
          <div className="modal">
            <div className="modal-header">
              <div>
                <div className="modal-title">{activeQ} Achievement Update</div>
                <div className="text-sm text-muted mt-4">{editingGoal.title}</div>
              </div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setEditingGoal(null)}><i className="ti ti-x"></i></button>
            </div>
            <div className="card-sm" style={{ background: 'var(--surface2)', marginBottom: 20 }}>
              <div className="grid-3">
                <div><div className="text-xs text-muted">UoM</div><div className="font-medium text-sm mt-4">{editingGoal.uom}</div></div>
                <div><div className="text-xs text-muted">Target</div><div className="font-medium text-sm mt-4">{editingGoal.target}</div></div>
                <div><div className="text-xs text-muted">Weightage</div><div className="font-medium text-sm mt-4">{editingGoal.weightage}%</div></div>
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Actual Achievement</label>
                <input className="form-input" type={editingGoal.uom === 'Timeline' ? 'date' : 'number'} value={form.actual} onChange={e => setForm(f => ({ ...f, actual: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-input form-select" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {['Not Started', 'On Track', 'Completed'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Comments (optional)</label>
              <textarea className="form-input" rows={2} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} placeholder="Any context or blockers..." />
            </div>
            {form.actual !== '' && (
              <div style={{ background: 'var(--success-bg)', padding: '10px 14px', borderRadius: 'var(--r-sm)', marginBottom: 16 }}>
                <div className="text-xs text-muted" style={{ marginBottom: 4 }}>Computed Score</div>
                <div className="font-semibold" style={{ color: 'var(--success)', fontSize: 18 }}>
                  {computeScore(editingGoal, { actual: parseFloat(form.actual) || 0 })?.toFixed(0)}%
                </div>
              </div>
            )}
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setEditingGoal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveUpdate} disabled={saving}>
                {saving ? <span className="spinner"></span> : null}Save Achievement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── APPROVALS PAGE ────────────────────────────────────────────
export function ApprovalsPage({ goals, ops, showToast }) {
  const { profile } = useAuth()
  const [selected, setSelected] = useState(null)
  const [comment, setComment] = useState('')
  const [editTarget, setEditTarget] = useState({})
  const [saving, setSaving] = useState(false)

  const pending = goals.filter(g => g.status === 'submitted')

  async function approve(g) {
    setSaving(true)
    try {
      await ops.approveGoal(g.id, editTarget[g.id], comment)
      showToast(`Goal approved: ${g.title}`)
      setSelected(null); setComment('')
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function rework(g) {
    if (!comment) return showToast('Please add a comment for rework')
    setSaving(true)
    try {
      await ops.returnForRework(g.id, comment)
      showToast('Goal returned for rework')
      setSelected(null); setComment('')
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Goal Approvals</div>
          <div className="page-sub">{pending.length} pending {pending.length === 1 ? 'goal' : 'goals'} for review</div>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="card"><EmptyState icon="ti-circle-check" title="All caught up" sub="No pending approvals" /></div>
      ) : pending.map(g => (
        <div key={g.id} className="card mb-16">
          <div className="flex-between mb-12">
            <div>
              <div className="font-semibold" style={{ fontSize: 15 }}>{g.title}</div>
              <div className="flex-center gap-8 mt-4">
                <span className="tag">{g.thrust_area}</span>
                <span className="text-xs text-muted">{g.uom}</span>
                <span className="badge badge-amber">Submitted</span>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">Target: {g.target}</div>
              <div className="text-sm text-muted">Weight: {g.weightage}%</div>
            </div>
          </div>
          <div className="text-sm text-muted mb-16">{g.description}</div>

          {selected === g.id ? (
            <div>
              <div className="form-group">
                <label className="form-label">Edit Target (optional)</label>
                <input className="form-input" type={g.uom === 'Timeline' ? 'date' : 'number'} defaultValue={g.target}
                  onChange={e => setEditTarget(t => ({ ...t, [g.id]: e.target.value }))} style={{ width: 200 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Comment / Feedback</label>
                <textarea className="form-input" rows={2} value={comment} onChange={e => setComment(e.target.value)} placeholder="Add feedback or approval notes..." />
              </div>
              <div className="flex-center gap-10">
                <button className="btn btn-success" onClick={() => approve(g)} disabled={saving}><i className="ti ti-check"></i>Approve</button>
                <button className="btn btn-danger" onClick={() => rework(g)} disabled={saving}><i className="ti ti-rotate-clockwise"></i>Return for Rework</button>
                <button className="btn btn-secondary" onClick={() => { setSelected(null); setComment('') }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="btn btn-secondary" onClick={() => setSelected(g.id)}>Review this Goal</button>
          )}
        </div>
      ))}
    </div>
  )
}

// ── CHECK-INS PAGE ────────────────────────────────────────────
export function CheckInsPage({ goals, ops, showToast }) {
  const { profile } = useAuth()
  const [activeQ, setActiveQ] = useState('Q2')
  const [modalGoal, setModalGoal] = useState(null)
  const [ciComment, setCiComment] = useState('')
  const [saving, setSaving] = useState(false)

  const teamGoals = goals.filter(g => g.status === 'approved')

  function getCheckIn(g, q) { return g.check_ins?.find(c => c.quarter === q) }
  function getAchievement(g, q) { return g.achievements?.find(a => a.quarter === q) }

  async function saveCheckIn(g) {
    if (!ciComment.trim()) return showToast('Please enter a check-in comment')
    setSaving(true)
    try {
      await ops.saveCheckIn(g.id, activeQ, ciComment, profile.id)
      showToast(`Check-in saved for ${g.title}`)
      setModalGoal(null); setCiComment('')
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Quarterly Check-ins</div>
        <div className="flex-center gap-8">
          {QUARTERS.map(q => <button key={q} className={`btn btn-sm ${activeQ === q ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveQ(q)}>{q}</button>)}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead><tr><th>Goal</th><th>Planned vs Actual</th><th>Check-in Status</th><th>Action</th></tr></thead>
          <tbody>
            {teamGoals.length === 0 && <tr><td colSpan={4}><EmptyState icon="ti-message-circle" title="No approved goals" /></td></tr>}
            {teamGoals.map(g => {
              const ach = getAchievement(g, activeQ)
              const ci = getCheckIn(g, activeQ)
              const score = ach ? computeScore(g, ach) : null
              return (
                <tr key={g.id}>
                  <td>
                    <div className="font-medium" style={{ fontSize: 13 }}>{g.title}</div>
                    <span className="tag">{g.thrust_area}</span>
                  </td>
                  <td>
                    <div className="text-sm">Target: <b>{g.target}</b> → Actual: <b>{ach?.actual ?? '—'}</b></div>
                    {score !== null && (
                      <div className="flex-center gap-6 mt-4">
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--success)' : 'var(--warning)' }}></div>
                        </div>
                        <span className="text-xs">{score.toFixed(0)}%</span>
                      </div>
                    )}
                  </td>
                  <td>
                    {ci ? (
                      <div><span className="badge badge-green">Done</span><div className="text-xs text-muted mt-4">{ci.created_at?.slice(0, 10)}</div></div>
                    ) : <span className="badge badge-gray">Pending</span>}
                  </td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setModalGoal(g); setCiComment(getCheckIn(g, activeQ)?.manager_comment || '') }}>
                      {ci ? 'Edit' : 'Add Check-in'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modalGoal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModalGoal(null)}>
          <div className="modal">
            <div className="modal-header">
              <div><div className="modal-title">{activeQ} Check-in</div><div className="text-sm text-muted mt-4">{modalGoal.title}</div></div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setModalGoal(null)}><i className="ti ti-x"></i></button>
            </div>
            <div className="card-sm" style={{ background: 'var(--surface2)', marginBottom: 20 }}>
              <div className="grid-3">
                <div><div className="text-xs text-muted">Target</div><div className="font-semibold mt-4">{modalGoal.target}</div></div>
                <div><div className="text-xs text-muted">{activeQ} Actual</div><div className="font-semibold mt-4">{getAchievement(modalGoal, activeQ)?.actual ?? '—'}</div></div>
                <div><div className="text-xs text-muted">Score</div>
                  <div className="font-semibold mt-4" style={{ color: 'var(--success)' }}>
                    {getAchievement(modalGoal, activeQ) ? computeScore(modalGoal, getAchievement(modalGoal, activeQ)).toFixed(0) + '%' : '—'}
                  </div>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Manager Check-in Comment</label>
              <textarea className="form-input" rows={4} value={ciComment} onChange={e => setCiComment(e.target.value)} placeholder="Document discussion, feedback, and next steps..." />
              <div className="form-hint">This will be visible to the employee and recorded.</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModalGoal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => saveCheckIn(modalGoal)} disabled={saving}>
                {saving ? <span className="spinner"></span> : null}Save Check-in
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── TEAM GOALS PAGE ───────────────────────────────────────────
export function TeamGoalsPage({ goals }) {
  return (
    <div>
      <div className="page-header"><div className="page-title">Team Goals</div></div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead><tr><th>Goal</th><th>Thrust Area</th><th>Target</th><th>Weightage</th><th>Status</th><th>Q2 Progress</th></tr></thead>
          <tbody>
            {goals.length === 0 && <tr><td colSpan={6}><EmptyState icon="ti-users" title="No team goals found" /></td></tr>}
            {goals.map(g => {
              const ach = g.achievements?.find(a => a.quarter === 'Q2')
              const score = ach ? computeScore(g, ach) : null
              return (
                <tr key={g.id}>
                  <td>
                    <div className="font-medium">{g.title}</div>
                    <div className="text-xs text-muted mt-4">{(g.description || '').slice(0, 50)}</div>
                  </td>
                  <td><span className="tag">{g.thrust_area}</span></td>
                  <td>{g.target}</td>
                  <td>{g.weightage}%</td>
                  <td><StatusBadge status={g.status} /></td>
                  <td>
                    {score !== null ? (
                      <div className="flex-center gap-8">
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)' }}></div>
                        </div>
                        <span className="text-sm">{score.toFixed(0)}%</span>
                      </div>
                    ) : <span className="text-faint text-sm">—</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
