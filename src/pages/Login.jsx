import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import BrandMark from '../components/BrandMark'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!supabase) {
      setError('Supabase is not configured. Add your environment variables and restart the app.')
      setLoading(false)
      return
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Failed to login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <section className="auth-hero" aria-label="AniTrack introduction">
          <p className="auth-hero-kicker">Your anime command center</p>
          <div className="brand brand--lg">
            <BrandMark className="brand-mark" size={52} />
            <div>
              <span className="brand-name">AniTrack</span>
              <span className="brand-tag">Watchlist / Discover / Track</span>
            </div>
          </div>
          <h2 className="auth-hero-title">
            Track every arc.
            <span className="accent">Miss nothing.</span>
          </h2>
          <p className="auth-hero-copy">
            A premium home for your watchlist. Log what you’re watching, follow your progress,
            and keep your next obsession within reach.
          </p>
          <ul className="auth-perks">
            <li><span className="perk-dot" aria-hidden="true"></span><span>Curate a personal watchlist with status and scores</span></li>
            <li><span className="perk-dot" aria-hidden="true"></span><span>See what the community is watching</span></li>
            <li><span className="perk-dot" aria-hidden="true"></span><span>Jump into rich anime details instantly</span></li>
          </ul>
        </section>

        <div className="auth-card">
          <div className="auth-card-header">
            <h1>Welcome back</h1>
            <p className="subtitle">Sign in to continue your watchlist.</p>
          </div>

          {error && <div className="error-message" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary btn-block">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-link">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
