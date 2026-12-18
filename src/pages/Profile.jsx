import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'

export default function Profile() {
  const { user, profile, loading, updateUsername } = useAuth()
  const navigate = useNavigate()
  
  const [newUsername, setNewUsername] = useState(profile?.username || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSave(e) {
    e.preventDefault()
    if (!newUsername.trim() || newUsername.trim().length < 3) {
      setMessage('Username must be at least 3 characters')
      return
    }
    
    setSaving(true)
    setMessage('')
    
    try {
      await updateUsername(newUsername)
      setMessage('Username updated!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err) {
      setMessage(err.message || 'Failed to update username')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>👤 Profile</h1>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">← Back</button>
      </header>

      <div className="profile-card">
        <div className="profile-avatar">
          {profile?.username ? profile.username.charAt(0).toUpperCase() : '?'}
        </div>
        
        <h2>@{profile?.username || 'No username'}</h2>
        <p className="profile-email">{user?.email}</p>

        <form onSubmit={handleSave} className="profile-form">
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="cool_otaku"
              minLength={3}
            />
          </div>
          
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Update Username'}
          </button>
        </form>

        {message && (
          <div className={`profile-message ${message.includes('Failed') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  )
}
