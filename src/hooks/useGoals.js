// src/hooks/useGoals.js — All Supabase operations for goals
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useGoals() {
  const { profile } = useAuth()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGoals = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    try {
      let query = supabase
        .from('goals')
        .select(`
          *,
          achievements(*),
          check_ins(*)
        `)
        .eq('cycle', '2025')
        .order('created_at', { ascending: false })

      // RLS handles filtering, but we scope further for employees
      if (profile.role === 'employee') {
        query = query.eq('employee_id', profile.id)
      }

      const { data, error } = await query
      if (error) throw error
      setGoals(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [profile])

  useEffect(() => { fetchGoals() }, [fetchGoals])

  // ── CREATE GOAL ───────────────────────────────────────────
  async function createGoal(formData, asDraft = false) {
    const { data, error } = await supabase
      .from('goals')
      .insert({
        employee_id: profile.id,
        thrust_area: formData.thrustArea,
        title: formData.title,
        description: formData.description,
        uom: formData.uom,
        target: String(formData.target),
        weightage: Number(formData.weightage),
        status: asDraft ? 'draft' : 'submitted',
        shared_goal: false,
        cycle: '2025',
      })
      .select()
      .single()
    if (error) throw error
    await fetchGoals()
    return data
  }

  // ── UPDATE GOAL ───────────────────────────────────────────
  async function updateGoal(goalId, updates) {
    const { error } = await supabase
      .from('goals')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', goalId)
    if (error) throw error
    await fetchGoals()
  }

  // ── DELETE GOAL ───────────────────────────────────────────
  async function deleteGoal(goalId) {
    const { error } = await supabase.from('goals').delete().eq('id', goalId)
    if (error) throw error
    await fetchGoals()
  }

  // ── APPROVE / REWORK ──────────────────────────────────────
  async function approveGoal(goalId, newTarget, comment) {
    const updates = { status: 'approved' }
    if (newTarget) updates.target = String(newTarget)
    await updateGoal(goalId, updates)
    await addAuditLog(goalId, 'Goal approved', comment || 'Approved')
  }

  async function returnForRework(goalId, comment) {
    await updateGoal(goalId, { status: 'rework' })
    await addAuditLog(goalId, 'Returned for rework', comment)
  }

  async function unlockGoal(goalId) {
    await updateGoal(goalId, { status: 'draft' })
    await addAuditLog(goalId, 'Goal unlocked by Admin', 'Admin override — goal reverted to draft')
  }

  // ── ACHIEVEMENT ───────────────────────────────────────────
  async function saveAchievement(goalId, quarter, actual, status, comment) {
    const { error } = await supabase
      .from('achievements')
      .upsert({
        goal_id: goalId,
        quarter,
        actual: String(actual),
        status,
        comment,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'goal_id,quarter' })
    if (error) throw error
    await fetchGoals()
  }

  // ── CHECK-IN ──────────────────────────────────────────────
  async function saveCheckIn(goalId, quarter, managerComment, managerId) {
    const { error } = await supabase
      .from('check_ins')
      .upsert({
        goal_id: goalId,
        quarter,
        manager_comment: managerComment,
        manager_id: managerId,
        created_at: new Date().toISOString(),
      }, { onConflict: 'goal_id,quarter' })
    if (error) throw error
    await fetchGoals()
  }

  // ── SHARED GOALS ──────────────────────────────────────────
  async function pushSharedGoal(formData) {
    const { data, error } = await supabase
      .from('goals')
      .insert({
        employee_id: profile.id, // assigned to admin who pushed it
        thrust_area: formData.thrustArea,
        title: formData.title,
        description: formData.description,
        uom: formData.uom,
        target: String(formData.target),
        weightage: Number(formData.defaultWeightage),
        status: 'approved',
        shared_goal: true,
        cycle: '2025',
      })
      .select()
      .single()
    if (error) throw error
    await addAuditLog(data.id, 'Shared goal pushed', `Dept-wide KPI by ${profile.name}`)
    await fetchGoals()
  }

  // ── AUDIT LOG ─────────────────────────────────────────────
  async function addAuditLog(goalId, action, note) {
    await supabase.from('audit_log').insert({
      goal_id: goalId,
      action,
      by_user_id: profile.id,
      by_name: profile.name,
      note,
    })
  }

  return {
    goals, loading, error, refetch: fetchGoals,
    createGoal, updateGoal, deleteGoal,
    approveGoal, returnForRework, unlockGoal,
    saveAchievement, saveCheckIn, pushSharedGoal,
  }
}

// ── AUDIT LOG HOOK ────────────────────────────────────────────
export function useAuditLog() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('audit_log')
        .select('*, goals(title)')
        .order('created_at', { ascending: false })
        .limit(100)
      setLogs(data || [])
      setLoading(false)
    }
    fetch()
  }, [])

  return { logs, loading }
}

// ── PROFILES HOOK (for manager's team) ───────────────────────
export function useTeamProfiles() {
  const { profile } = useAuth()
  const [team, setTeam] = useState([])

  useEffect(() => {
    if (!profile || profile.role !== 'manager') return
    supabase
      .from('profiles')
      .select('*')
      .eq('manager_id', profile.id)
      .then(({ data }) => setTeam(data || []))
  }, [profile])

  return team
}
