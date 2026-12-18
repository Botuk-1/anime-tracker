import { Link } from 'react-router-dom'

export default function SetupScreen() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 600 }}>
        <h1>🎬 Anime Tracker</h1>
        <p className="subtitle">Setup Required</p>
        
        <div style={{ 
          background: '#0f0f1a', 
          padding: '24px', 
          borderRadius: '12px',
          marginBottom: '24px'
        }}>
          <h3 style={{ color: '#e94560', marginBottom: '16px' }}>To get started:</h3>
          <ol style={{ paddingLeft: 20, lineHeight: 2, color: '#ccc' }}>
            <li>Create a free account at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" style={{ color: '#e94560' }}>supabase.com</a></li>
            <li>Create a new project and copy your URL + anon key</li>
            <li>Create a file <code>.env.local</code> in the project root with:</li>
          </ol>
          <pre style={{ 
            background: '#1a1a2e', 
            padding: '16px', 
            borderRadius: '8px',
            marginTop: '12px',
            overflowX: 'auto',
            fontSize: '0.85rem',
            color: '#ff6b6b'
          }}>
{`VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key`}
          </pre>
          <ol style={{ paddingLeft: 20, lineHeight: 2, color: '#ccc', marginTop: '16px' }}>
            <li>Run the SQL from <code>schema.sql</code> in Supabase SQL Editor</li>
            <li>Restart the dev server or rebuild for production</li>
          </ol>
        </div>

        <p style={{ color: '#888', textAlign: 'center' }}>
          Once configured, you'll be able to sign up and start tracking anime!
        </p>
      </div>
    </div>
  )
}
