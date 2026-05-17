// src/pages/LoginPage.jsx
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const DEMO_ACCOUNTS = {
  employee: { email: 'employee@demo.com', password: 'Demo1234!', name: 'Priya Sharma', dept: 'Engineering' },
  manager:  { email: 'manager@demo.com',  password: 'Demo1234!', name: 'Arjun Mehta',  dept: 'Engineering' },
  admin:    { email: 'admin@demo.com',    password: 'Demo1234!', name: 'Rekha Nair',   dept: 'HR' },
}

const ROLE_META = {
  employee: { icon: 'ti-user', label: 'Employee', desc: 'Set & track your goals' },
  manager:  { icon: 'ti-users', label: 'Manager', desc: 'Review team goals' },
  admin:    { icon: 'ti-shield', label: 'Admin', desc: 'Full portal access' },
}

export default function LoginPage() {
  const { signIn } = useAuth()
  const [selectedRole, setSelectedRole] = useState('employee')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [useCustom, setUseCustom] = useState(false)

  function selectRole(role) {
    setSelectedRole(role)
    setError('')
    if (!useCustom) {
      setEmail(DEMO_ACCOUNTS[role].email)
      setPassword(DEMO_ACCOUNTS[role].password)
    }
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDemoLogin(role) {
    setError('')
    setLoading(true)
    try {
      await signIn(DEMO_ACCOUNTS[role].email, DEMO_ACCOUNTS[role].password)
    } catch (err) {
      setError('Demo accounts not set up yet. See setup instructions.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Brand */}
        <div className="login-brand" style={{ justifyContent: 'center', marginBottom: 32 }}>
          <div className="brand-logo">
            <i className="ti ti-atom" style={{ color: '#fff', fontSize: 17 }}></i>
          </div>
          <div>
            <div className="brand-name" style={{ fontSize: 18 }}>AtomQuest</div>
            <div className="brand-sub">Goal Setting & Tracking Portal</div>
          </div>
        </div>

        <div className="login-card">
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>Sign in to your account</div>
            <div className="text-sm text-muted">Select your role and enter credentials</div>
          </div>

          {/* Role selector */}
          <div className="section-label">I am a</div>
          <div className="role-cards">
            {Object.entries(ROLE_META).map(([role, meta]) => (
              <div
                key={role}
                className={`role-card ${selectedRole === role ? 'selected' : ''}`}
                onClick={() => selectRole(role)}
              >
                <i className={`ti ${meta.icon}`}></i>
                <div className="role-card-label">{meta.label}</div>
              </div>
            ))}
          </div>

          {/* Demo hint */}
          <div className="demo-hint">
            <div style={{ fontWeight: 600, marginBottom: 2 }}>
              <i className="ti ti-info-circle" style={{ marginRight: 4 }}></i>
              Demo: {ROLE_META[selectedRole].label}
            </div>
            <div style={{ color: 'var(--accent-text)' }}>
              {DEMO_ACCOUNTS[selectedRole].email} · {DEMO_ACCOUNTS[selectedRole].desc}
            </div>
          </div>

          {/* Login form */}
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={useCustom ? email : DEMO_ACCOUNTS[selectedRole].email}
                onChange={e => { setUseCustom(true); setEmail(e.target.value) }}
                placeholder="you@company.com"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 8 }}>
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                value={useCustom ? password : DEMO_ACCOUNTS[selectedRole].password}
                onChange={e => { setUseCustom(true); setPassword(e.target.value) }}
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: 16 }}>
                <i className="ti ti-alert-circle" style={{ marginRight: 6 }}></i>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              style={{ justifyContent: 'center', marginTop: 8, padding: '11px 16px', fontSize: 14 }}
              disabled={loading}
            >
              {loading ? <span className="spinner"></span> : <i className="ti ti-login"></i>}
              {loading ? 'Signing in...' : `Sign in as ${ROLE_META[selectedRole].label}`}
            </button>
          </form>

          {/* Quick demo buttons */}
          <div className="divider" style={{ margin: '20px 0' }}></div>
          <div className="section-label" style={{ marginBottom: 10 }}>Quick demo access</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {Object.entries(ROLE_META).map(([role, meta]) => (
              <button
                key={role}
                className="btn btn-secondary btn-sm"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => handleDemoLogin(role)}
                disabled={loading}
              >
                <i className={`ti ${meta.icon}`} style={{ fontSize: 13 }}></i>
                {meta.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-faint" style={{ textAlign: 'center', marginTop: 10 }}>
            Demo accounts must be created in Supabase first — see setup guide
          </div>
        </div>
      </div>
    </div>
  )
}
