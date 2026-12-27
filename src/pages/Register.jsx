import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import BrandMark from '../components/BrandMark'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!supabase) {
      setError('Supabase is not configured. Add your environment variables and restart the app.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!username.trim() || username.trim().length < 3) {
      setError('Username must be at least 3 characters')
      return
    }

    setLoading(true)

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password
      })

      if (authError) throw authError

      const { error: profileError } = await supabase.from('profiles').insert([{
        id: authData.user.id,
        username: username.trim().toLowerCase(),
      }])

      if (profileError) throw profileError

      alert('Account created! You can now sign in.')
      navigate('/login')
    } catch (err) {
      setError(err.message || 'Failed to register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero" aria-label="AniTrack introduction">
          <p className="auth-hero-kicker">Start your list</p>
          <div className="brand brand--lg">
            <BrandMark className="brand-mark" size={52} />
            <div>
              <span className="brand-name">AniTrack</span>
              <span className="brand-tag">Watchlist / Discover / Track</span>
            </div>
          </div>
          <h2 className="auth-hero-title">
            Your next saga
            <span className="accent">starts here.</span>
          </h2>
          <p className="auth-hero-copy">
            Build a watchlist that feels like yours. Track episodes, rate favorites,
            and keep every season organized in one beautiful place.
          </p>
          <ul className="auth-perks">
            <li><span className="perk-dot" aria-hidden="true"></span><span>Personal profile with a clean public handle</span></li>
            <li><span className="perk-dot" aria-hidden="true"></span><span>Fast status and episode tracking</span></li>
            <li><span className="perk-dot" aria-hidden="true"></span><span>Made for late-night anime sessions</span></li>
          </ul>
        </section>

        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Create account</h1>
            <p className="subtitle">Claim your handle and start tracking.</p>
          </div>

          {error && <div className="error-message" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="register-username">Username</label>
              <input
                id="register-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                placeholder="your_handle"
                minLength={3}
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="At least 6 characters"
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-confirm">Confirm password</label>
              <input
                id="register-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="new-password"
                placeholder="Repeat your password"
                minLength={6}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary btn-block">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
