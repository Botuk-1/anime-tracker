import { Link } from 'react-router-dom'
import BrandMark from '../components/BrandMark'

export default function SetupScreen() {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-card auth-card-wide">
          <div className="auth-card-header">
            <div className="brand brand--lg" style={{ marginBottom: '20px' }}>
              <BrandMark className="brand-mark" size={52} />
              <div>
                <span className="brand-name">AniTrack</span>
                <span className="brand-tag">Setup required</span>
              </div>
            </div>
            <h1>Connect Supabase</h1>
            <p className="subtitle">
              AniTrack needs a Supabase project before it can sign users in and store watchlists.
              This takes a couple of minutes.
            </p>
          </div>

          <ol className="setup-steps">
            <li>Create a free project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">supabase.com</a>.</li>
            <li>Copy your Project URL and anon key from Project Settings → API.</li>
            <li>Create a <code>.env.local</code> file in the project root:</li>
          </ol>

          <pre className="setup-code">{`VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key`}</pre>

          <ol className="setup-steps" start={4}>
            <li>Run the SQL from <code>schema.sql</code> in the Supabase SQL Editor.</li>
            <li>Restart the dev server (or rebuild) so Vite picks up the env vars.</li>
          </ol>

          <p className="setup-note">
            Once configured, reload this page and you’ll be able to create an account and start tracking anime.
          </p>

          <p className="auth-link" style={{ marginTop: '20px' }}>
            <Link to="/login">Back to sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
