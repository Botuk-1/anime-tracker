import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'
import { supabase } from '../lib/supabase'

const STATUS_OPTIONS = [
  { value: 'plan_to_watch', label: 'Plan to Watch' },
  { value: 'watching', label: 'Currently Watching' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'dropped', label: 'Dropped' },
]

const TYPE_OPTIONS = ['TV', 'Movie', 'OVA', 'ONA', 'Special', 'Music']

export default function Dashboard() {
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()
  
  const [animeList, setAnimeList] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  // Add anime form state
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    episodes: '',
    total_episodes: '',
    season: '',
    year: '',
    type: 'TV',
    genres: '',
    image_url: '',
  })
  const [formError, setFormError] = useState('')

  // Fetch user's anime list
  useEffect(() => {
    if (!user) return
    fetchAnimeList()
  }, [user])

  async function fetchAnimeList() {
    try {
      const { data, error } = await supabase
        .from('anime_watchlist')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setAnimeList(data || [])
    } catch (err) {
      console.error('Error fetching anime list:', err)
    } finally {
      setLoadingList(false)
    }
  }

  async function handleAddAnime(e) {
    e.preventDefault()
    setFormError('')

    if (!formData.title.trim()) {
      setFormError('Please enter an anime name')
      return
    }

    try {
      // Generate unique ID (keep it under 2 billion for PostgreSQL integer)
      const mal_id = Math.floor(Date.now() / 1000) % 2000000000

      console.log('Inserting anime:', { user_id: user.id, mal_id })

      const insertData = {
        user_id: user.id,
        mal_id: mal_id,
        title: formData.title.trim(),
        image_url: formData.image_url || '',
        status: 'plan_to_watch',
        score: null,
        episodes_watched: 0,
        total_episodes: parseInt(formData.total_episodes) || null,
      }

      if (formData.season) insertData.season = formData.season
      if (formData.year) insertData.year = parseInt(formData.year)
      if (formData.type) insertData.type = formData.type
      if (formData.genres) insertData.genres = formData.genres

      console.log('Insert data:', insertData)

      const { error } = await supabase.from('anime_watchlist').insert([insertData])
      if (error) throw error
      
      setFormData({ title: '', episodes: '', total_episodes: '', season: '', year: '', type: 'TV', genres: '', image_url: '' })
      setShowForm(false)
      await fetchAnimeList()
    } catch (err) {
      console.error('Error adding anime:', err)
      let msg = 'Failed to add anime.'
      if (err.message?.includes('duplicate')) msg = `This anime is already in your list!`
      else if (err.message?.includes('auth')) msg = 'Please log in again and try.'
      else if (err.message?.includes('new row')) msg = 'Database table not set up. Run the SQL schema in Supabase.'
      else msg = `Error: ${err.message || err}`
      setFormError(msg)
    }
  }

  async function updateStatus(malId, status) {
    if (!supabase) return
    
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ status })
        .eq('mal_id', malId)
      
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating status:', err)
    }
  }

  async function updateScore(malId, score) {
    if (!supabase) return
    
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ score: parseInt(score) })
        .eq('mal_id', malId)
      
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating score:', err)
    }
  }

  async function updateEpisodes(malId, episodes) {
    if (!supabase) return
    
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ episodes_watched: parseInt(episodes) })
        .eq('mal_id', malId)
      
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating episodes:', err)
    }
  }

  async function removeFromWatchlist(malId) {
    if (!supabase) return
    
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .delete()
        .eq('mal_id', malId)
      
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error removing from watchlist:', err)
    }
  }

  function handleLogout() {
    supabase.auth.signOut()
    navigate('/login')
  }

  // Filter anime list
  const filteredList = filterStatus === 'all' 
    ? animeList 
    : animeList.filter(a => a.status === filterStatus)

  if (loading || !user) return <div className="loading">Loading...</div>

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>🎬 Anime Tracker</h1>
        <nav className="main-nav">
          <button onClick={() => navigate('/dashboard')} className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>My List</button>
          <button onClick={() => navigate('/browse')} className={`nav-link ${location.pathname === '/browse' ? 'active' : ''}`}>Browse</button>
          <button onClick={() => navigate('/profile')} className={`nav-link`}>Profile</button>
        </nav>
        <div className="header-actions">
          {profile?.username && <span className="user-email">@{profile.username}</span>}
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>
      </header>

      {/* Add Anime Button / Form */}
      <section className="add-section">
        {!showForm ? (
          <button onClick={() => setShowForm(true)} className="btn-add-anime">
            + Add Anime to List
          </button>
        ) : (
          <div className="add-form-card">
            <h2>Add New Anime</h2>
            
            {formError && <div className="error-message">{formError}</div>}
            
            <form onSubmit={handleAddAnime}>
              <div className="form-row">
                <div className="form-group">
                  <label>Anime Name *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Attack on Titan"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Type</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                    {TYPE_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Episodes</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.total_episodes}
                    onChange={(e) => setFormData({...formData, total_episodes: e.target.value})}
                    placeholder="e.g. 25"
                  />
                </div>

                <div className="form-group">
                  <label>Season</label>
                  <input
                    type="text"
                    value={formData.season}
                    onChange={(e) => setFormData({...formData, season: e.target.value})}
                    placeholder="e.g. Spring 2024"
                  />
                </div>

                <div className="form-group">
                  <label>Year</label>
                  <input
                    type="number"
                    min="1900"
                    max="2030"
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: e.target.value})}
                    placeholder="e.g. 2024"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Genres (comma separated)</label>
                  <input
                    type="text"
                    value={formData.genres}
                    onChange={(e) => setFormData({...formData, genres: e.target.value})}
                    placeholder="e.g. Action, Drama, Fantasy"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group full-width">
                  <label>Cover Image URL (optional)</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">Add to Watchlist</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}
      </section>

      {/* Stats */}
      {animeList.length > 0 && (
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-number">{animeList.filter(a => a.status === 'watching').length}</div>
            <div className="stat-label">Watching</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{animeList.filter(a => a.status === 'completed').length}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{animeList.filter(a => a.status === 'plan_to_watch').length}</div>
            <div className="stat-label">Plan to Watch</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{animeList.length}</div>
            <div className="stat-label">Total</div>
          </div>
        </div>
      )}

      {/* Filter */}
      <section className="filter-section">
        <h2>Your Watchlist ({animeList.length})</h2>
        <div className="filter-tabs">
          {['all', ...STATUS_OPTIONS.map(s => s.value)].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`filter-tab ${filterStatus === status ? 'active' : ''}`}
            >
              {status === 'all' ? 'All' : STATUS_OPTIONS.find(s => s.value === status)?.label || status}
              ({status === 'all' 
                ? animeList.length 
                : animeList.filter(a => a.status === status).length})
            </button>
          ))}
        </div>
      </section>

      {/* Anime List */}
      <section className="anime-list">
        {loadingList ? (
          <p>Loading...</p>
        ) : filteredList.length === 0 ? (
          <div className="empty-state">
            <p>{filterStatus !== 'all' 
              ? `No anime with status "${STATUS_OPTIONS.find(s => s.value === filterStatus)?.label}"`
              : 'Your watchlist is empty. Click "Add Anime to List" above to get started!'}</p>
          </div>
        ) : (
          filteredList.map(anime => (
            <div key={anime.mal_id} className="anime-card">
              {anime.image_url ? (
                <img src={anime.image_url} alt={anime.title} className="anime-card-image" />
              ) : (
                <div className="anime-card-placeholder">🎬</div>
              )}
              <div className="anime-card-content">
                <h3>{anime.title}</h3>
                
                {(anime.type || anime.season || anime.year) && (
                  <p className="anime-meta-info">
                    {anime.type && `${anime.type} • `}
                    {anime.season && `${anime.season}${anime.year ? ' ' : ''}`}
                    {anime.year && `${anime.year}`}
                    {anime.genres && ` • ${anime.genres}`}
                  </p>
                )}

                <div className="anime-card-meta">
                  <label>Status:</label>
                  <select 
                    value={anime.status}
                    onChange={(e) => updateStatus(anime.mal_id, e.target.value)}
                    className="status-select"
                  >
                    {STATUS_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div className="anime-card-meta">
                  <label>Episodes:</label>
                  <input 
                    type="number"
                    min="0"
                    max={anime.total_episodes || 999}
                    value={anime.episodes_watched || 0}
                    onChange={(e) => updateEpisodes(anime.mal_id, e.target.value)}
                    className="episode-input"
                  />
                  <span>/ {anime.total_episodes || '?'}</span>
                </div>

                <div className="anime-card-meta">
                  <label>Score:</label>
                  <select 
                    value={anime.score || ''}
                    onChange={(e) => updateScore(anime.mal_id, e.target.value)}
                    className="score-select"
                  >
                    <option value="">No score</option>
                    {[10,9,8,7,6,5,4,3,2,1].map(n => (
                      <option key={n} value={n}>{n}/10</option>
                    ))}
                  </select>
                </div>

                <button 
                  onClick={() => removeFromWatchlist(anime.mal_id)}
                  className="btn-remove"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
