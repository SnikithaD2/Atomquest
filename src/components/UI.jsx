// src/components/UI.jsx — Shared reusable components
import { useEffect } from 'react'

export const THRUST_AREAS = ['Customer Satisfaction','Revenue Growth','Operational Excellence','People Development','Digital Transformation','Cost Reduction','Quality & Compliance','Innovation']
export const UOM_TYPES = ['Numeric (Min)','Numeric (Max)','Percentage (Min)','Percentage (Max)','Timeline','Zero-based']
export const QUARTERS = ['Q1','Q2','Q3','Q4']
export const CURRENT_CYCLE = '2025'

export function computeScore(goal, achievement) {
  if (!achievement || achievement.actual == null) return null
  const { uom, target } = goal
  const actual = parseFloat(achievement.actual)
  if (uom === 'Numeric (Min)' || uom === 'Percentage (Min)') return Math.min(1, actual / parseFloat(target)) * 100
  if (uom === 'Numeric (Max)' || uom === 'Percentage (Max)') return Math.min(1, parseFloat(target) / actual) * 100
  if (uom === 'Zero-based') return actual === 0 ? 100 : 0
  if (uom === 'Timeline') return achievement.status === 'Completed' ? 100 : 50
  return 0
}

export function StatusBadge({ status }) {
  const map = {
    draft: ['gray','Draft'], submitted: ['amber','Submitted'],
    approved: ['green','Approved'], rework: ['red','Needs Rework'],
    'Not Started': ['gray','Not Started'], 'On Track': ['blue','On Track'],
    Completed: ['green','Completed'], active: ['green','Active'],
    closed: ['gray','Closed'], upcoming: ['amber','Upcoming'],
  }
  const [color, label] = map[status] || ['gray', status]
  return <span className={`badge badge-${color}`}>{label}</span>
}

export function Avatar({ name, role }) {
  const roleInitial =
    role === 'employee'
      ? 'E'
      : role === 'manager'
      ? 'M'
      : role === 'admin'
      ? 'A'
      : '?'

  return (
    <div className="avatar">
      {roleInitial}
    </div>
  )
}

export function Toast({ message, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t) }, [onClose])
  return (
    <div className="toast">
      <i className="ti ti-check" style={{ color: '#C0DD97' }}></i>
      {message}
    </div>
  )
}

export function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="loading-screen">
      <div style={{ width: 32, height: 32, border: '3px solid var(--border-md)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></div>
      <span>{message}</span>
    </div>
  )
}

export function EmptyState({ icon, title, sub }) {
  return (
    <div className="empty-state">
      <i className={`ti ${icon}`}></i>
      <div className="font-semibold">{title}</div>
      {sub && <div className="text-sm text-muted mt-8">{sub}</div>}
    </div>
  )
}
