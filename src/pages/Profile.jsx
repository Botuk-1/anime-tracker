import { useState, useEffect } from 'react'
import { useAuth } from '../components/AuthContext'
import Layout from '../components/Layout'

export default function Profile() {
  const { user, profile, updateUsername } = useAuth()

  const [newUsername, setNewUsername] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  useEffect(() => {
    if (profile?.username) setNewUsername(profile.username)
  }, [profile?.username])

  async function handleSave(e) {
    e.preventDefault()
    const trimmed = newUsername.trim()
    if (!trimmed || trimmed.length < 3) {
      setMessage('Username must be at least 3 characters.')
      setIsError(true)
      return
    }

    setSaving(true)
    setMessage('')
    setIsError(false)

    try {
      await updateUsername(trimmed)
      setMessage('Username updated.')
      setIsError(false)
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage(err.message || 'Failed to update username.')
      setIsError(true)
    } finally {
      setSaving(false)
    }
  }

  const displayName = profile?.username || 'No username'

  return (
    <Layout>
      <section className="page-header">
        <div>
          <p className="page-kicker">Account</p>
          <h1 className="page-title">Your <span className="accent">profile</span></h1>
          <p className="page-subtitle">Manage the identity that shows up on your watchlist and in the community feed.</p>
        </div>
      </section>

      <section className="profile-shell">
        <div className="profile-card">
          <div className="profile-banner" aria-hidden="true"></div>
          <div className="profile-card-body">
            <div className="profile-avatar">
              {profile?.username ? profile.username.charAt(0).toUpperCase() : '?'}
            </div>

            <p className="profile-handle">@{displayName}</p>
            <p className="profile-email">{user?.email}</p>

            <form onSubmit={handleSave} className="profile-form">
              <div className="form-group">
                <label htmlFor="profile-username">Username</label>
                <input
                  id="profile-username"
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="your_handle"
                  minLength={3}
                  autoComplete="username"
                />
                <p className="field-hint">3+ characters. This is how others see you in Browse.</p>
              </div>

              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : 'Save username'}
              </button>
            </form>

            {message && (
              <div className={isError ? 'error-message profile-message' : 'notice-success profile-message'} role="status">
                {message}
              </div>
            )}
          </div>
        </div>

        <div className="profile-side">
          <div className="detail-panel">
            <h2>Account details</h2>
            <div className="detail-facts" style={{ gridTemplateColumns: '1fr' }}>
              <div className="fact">
                <span className="fact-label">Email</span>
                <span className="fact-value">{user?.email || '—'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Username</span>
                <span className="fact-value">@{displayName}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Member ID</span>
                <span className="fact-value" style={{ fontSize: '0.78rem', color: '#cfc7e2', wordBreak: 'break-all' }}>{user?.id || '—'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
