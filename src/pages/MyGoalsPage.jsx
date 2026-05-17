// src/pages/MyGoalsPage.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { THRUST_AREAS, UOM_TYPES, StatusBadge, EmptyState } from '../components/UI'

export default function MyGoalsPage({ goals, ops, showToast }) {
  const { profile } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const [editGoal, setEditGoal] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const myGoals = goals.filter(g => g.employee_id === profile?.id)
  const totalWeight = myGoals.reduce((s, g) => s + g.weightage, 0)
  const canAdd = myGoals.length < 8

  const emptyForm = { thrustArea: '', title: '', description: '', uom: 'Numeric (Min)', target: '', weightage: '' }
  const [form, setForm] = useState(emptyForm)

  function openAdd() { setForm(emptyForm); setEditGoal(null); setErrors({}); setShowForm(true) }
  function openEdit(g) {
    if (g.status === 'approved') return showToast('Approved goals are locked. Contact admin to unlock.')
    setForm({ thrustArea: g.thrust_area, title: g.title, description: g.description || '', uom: g.uom, target: g.target, weightage: String(g.weightage) })
    setEditGoal(g); setErrors({}); setShowForm(true)
  }

  function validate() {
    const e = {}
    if (!form.thrustArea) e.thrustArea = 'Required'
    if (!form.title.trim()) e.title = 'Required'
    if (!form.target) e.target = 'Required'
    const w = Number(form.weightage)
    if (!w || w < 10) e.weightage = 'Min 10%'
    if (w > 90) e.weightage = 'Max 90%'
    const existing = myGoals.filter(g => !editGoal || g.id !== editGoal.id)
    const usedWeight = existing.reduce((s, g) => s + g.weightage, 0)
    if (usedWeight + w > 100) e.weightage = `Exceeds 100% (available: ${100 - usedWeight}%)`
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(asDraft) {
    if (!validate()) return
    setSaving(true)
    try {
      if (editGoal) {
        await ops.updateGoal(editGoal.id, {
          thrust_area: form.thrustArea, title: form.title, description: form.description,
          uom: form.uom, target: String(form.target), weightage: Number(form.weightage),
          status: asDraft ? 'draft' : 'submitted',
        })
        showToast(asDraft ? 'Goal saved as draft' : 'Goal submitted for approval')
      } else {
        await ops.createGoal(form, asDraft)
        showToast(asDraft ? 'Goal saved as draft' : 'Goal submitted for approval')
      }
      setShowForm(false)
    } catch (err) {
      showToast('Error: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(g) {
    if (g.status === 'approved') return showToast('Cannot delete approved goals.')
    if (!confirm('Delete this goal?')) return
    try {
      await ops.deleteGoal(g.id)
      showToast('Goal deleted')
    } catch (err) {
      showToast('Error: ' + err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">My Goals</div>
          <div className="page-sub">FY2025 · {myGoals.length}/8 goals · {totalWeight}% weightage used</div>
        </div>
        {canAdd && <button className="btn btn-primary" onClick={openAdd}><i className="ti ti-plus"></i>New Goal</button>}
      </div>

      {/* Weightage bar */}
      <div className="weightage-meter">
        <i className="ti ti-scale" style={{ color: 'var(--text-muted)', fontSize: 16 }}></i>
        <div style={{ flex: 1 }}>
          <div className="flex-between mb-4">
            <span className="text-xs text-muted">Total Weightage</span>
            <span className="text-xs font-semibold" style={{ color: totalWeight === 100 ? 'var(--success)' : totalWeight > 100 ? 'var(--danger)' : 'var(--warning)' }}>
              {totalWeight}% / 100%
            </span>
          </div>
          <div className="progress-bar" style={{ height: 8 }}>
            <div className="progress-fill" style={{ width: `${Math.min(totalWeight, 100)}%`, background: totalWeight === 100 ? 'var(--success)' : totalWeight > 100 ? 'var(--danger)' : 'var(--accent)' }}></div>
          </div>
        </div>
        {totalWeight === 100 && <i className="ti ti-circle-check" style={{ color: 'var(--success)', fontSize: 18 }}></i>}
      </div>

      {myGoals.length === 0 ? (
        <div className="card"><EmptyState icon="ti-target" title="No goals yet" sub="Create your first goal for FY2025" /></div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table">
            <thead><tr>
              <th>Goal</th><th>Thrust Area</th><th>UoM</th><th>Target</th><th>Weightage</th><th>Status</th><th style={{ width: 80 }}>Actions</th>
            </tr></thead>
            <tbody>
              {myGoals.map(g => (
                <tr key={g.id}>
                  <td>
                    <div className="font-medium" style={{ fontSize: 13.5 }}>{g.title}</div>
                    <div className="text-xs text-muted mt-4">{(g.description || '').slice(0, 60)}{(g.description || '').length > 60 ? '...' : ''}</div>
                    {g.shared_goal && <span className="badge badge-blue" style={{ marginTop: 4, fontSize: 10 }}>Shared</span>}
                  </td>
                  <td><span className="tag">{g.thrust_area}</span></td>
                  <td className="text-muted text-sm">{g.uom}</td>
                  <td className="font-medium">{g.target}{g.uom?.includes('%') ? ' %' : ''}</td>
                  <td><span className="font-semibold">{g.weightage}%</span></td>
                  <td><StatusBadge status={g.status} /></td>
                  <td>
                    <div className="flex-center gap-8">
                      <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(g)} title="Edit"><i className="ti ti-edit" style={{ fontSize: 14 }}></i></button>
                      {g.status !== 'approved' && <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(g)} title="Delete"><i className="ti ti-trash" style={{ fontSize: 14 }}></i></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editGoal ? 'Edit Goal' : 'New Goal'}</div>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowForm(false)}><i className="ti ti-x"></i></button>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Thrust Area</label>
                <select className="form-input form-select" value={form.thrustArea} onChange={e => setForm(f => ({ ...f, thrustArea: e.target.value }))}>
                  <option value="">Select...</option>
                  {THRUST_AREAS.map(t => <option key={t}>{t}</option>)}
                </select>
                {errors.thrustArea && <div className="form-error">{errors.thrustArea}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Unit of Measurement</label>
                <select className="form-input form-select" value={form.uom} onChange={e => setForm(f => ({ ...f, uom: e.target.value }))}>
                  {UOM_TYPES.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Goal Title</label>
              <input className="form-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Increase API throughput by 40%" />
              {errors.title && <div className="form-error">{errors.title}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={2} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of this goal..." />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Target {form.uom === 'Timeline' ? '(Date)' : form.uom?.includes('%') ? '(%)' : ''}</label>
                <input className="form-input" type={form.uom === 'Timeline' ? 'date' : 'number'} value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} min={0} />
                {errors.target && <div className="form-error">{errors.target}</div>}
                <div className="form-hint">{form.uom === 'Numeric (Max)' ? 'Lower = better (TAT, Cost)' : form.uom === 'Zero-based' ? 'Zero = 100% success' : ''}</div>
              </div>
              <div className="form-group">
                <label className="form-label">Weightage (%)</label>
                <input className="form-input" type="number" min={10} max={90} value={form.weightage} onChange={e => setForm(f => ({ ...f, weightage: e.target.value }))} />
                {errors.weightage && <div className="form-error">{errors.weightage}</div>}
                <div className="form-hint">Min 10%, available: {100 - myGoals.filter(g => !editGoal || g.id !== editGoal.id).reduce((s, g) => s + g.weightage, 0)}%</div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => handleSubmit(true)} disabled={saving}>Save Draft</button>
              <button className="btn btn-primary" onClick={() => handleSubmit(false)} disabled={saving}>
                {saving ? <span className="spinner"></span> : null}Submit for Approval
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
