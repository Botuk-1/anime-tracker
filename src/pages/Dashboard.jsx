import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../components/AuthContext'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { IconPlus, IconArrowRight, IconTrash } from '../components/Icons'

const STATUS_OPTIONS = [
  { value: 'plan_to_watch', label: 'Plan to Watch' },
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'dropped', label: 'Dropped' },
]

const FILTER_OPTIONS = [{ value: 'all', label: 'All' }, ...STATUS_OPTIONS]
const TYPE_OPTIONS = ['TV', 'Movie', 'OVA', 'ONA', 'Special', 'Music']

function getStatusLabel(value) {
  return STATUS_OPTIONS.find((s) => s.value === value)?.label || value
}

function getMetaLine(anime) {
  return [anime.type, anime.season ? `${anime.season}${anime.year ? ` ${anime.year}` : ''}` : anime.year, anime.genres]
    .filter(Boolean)
    .join(' • ')
}

export default function Dashboard() {
  const { user, profile } = useAuth()

  const [animeList, setAnimeList] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')

  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    total_episodes: '',
    season: '',
    year: '',
    type: 'TV',
    genres: '',
    image_url: '',
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    fetchAnimeList()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      setFormError('Please enter an anime name.')
      return
    }

    setSaving(true)
    try {
      // Keep under PostgreSQL integer range (legacy schema quirk; sigh).
      const mal_id = Math.floor(Date.now() / 1000) % 2000000000

      const insertData = {
        user_id: user.id,
        mal_id,
        title: formData.title.trim(),
        image_url: formData.image_url || '',
        status: 'plan_to_watch',
        score: null,
        episodes_watched: 0,
        total_episodes: parseInt(formData.total_episodes, 10) || null,
      }

      if (formData.season) insertData.season = formData.season
      if (formData.year) insertData.year = parseInt(formData.year, 10)
      if (formData.type) insertData.type = formData.type
      if (formData.genres) insertData.genres = formData.genres

      const { error } = await supabase.from('anime_watchlist').insert([insertData])
      if (error) throw error

      setFormData({ title: '', total_episodes: '', season: '', year: '', type: 'TV', genres: '', image_url: '' })
      setShowForm(false)
      await fetchAnimeList()
    } catch (err) {
      console.error('Error adding anime:', err)
      let msg = 'Failed to add anime.'
      if (err.message?.includes('duplicate')) msg = 'This anime is already in your list.'
      else if (err.message?.includes('auth')) msg = 'Please log in again and try.'
      else if (err.message?.includes('new row')) msg = 'Database table not set up. Run the SQL schema in Supabase.'
      else msg = `Error: ${err.message || err}`
      setFormError(msg)
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(malId, status) {
    if (!supabase || malId === null || malId === undefined) return
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ status })
        .eq('mal_id', malId)
        .eq('user_id', user.id)
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating status:', err)
    }
  }

  async function updateScore(malId, score) {
    if (!supabase || malId === null || malId === undefined) return
    try {
      const value = score === '' ? null : parseInt(score, 10)
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ score: value })
        .eq('mal_id', malId)
        .eq('user_id', user.id)
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating score:', err)
    }
  }

  async function updateEpisodes(malId, episodes) {
    if (!supabase || malId === null || malId === undefined) return
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .update({ episodes_watched: parseInt(episodes, 10) || 0 })
        .eq('mal_id', malId)
        .eq('user_id', user.id)
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error updating episodes:', err)
    }
  }

  async function removeFromWatchlist(malId) {
    if (!supabase || malId === null || malId === undefined) return
    try {
      const { error } = await supabase
        .from('anime_watchlist')
        .delete()
        .eq('mal_id', malId)
        .eq('user_id', user.id)
      if (error) throw error
      await fetchAnimeList()
    } catch (err) {
      console.error('Error removing from watchlist:', err)
    }
  }

  const filteredList = filterStatus === 'all'
    ? animeList
    : animeList.filter((a) => a.status === filterStatus)

  const watchingCount = animeList.filter((a) => a.status === 'watching').length
  const completedCount = animeList.filter((a) => a.status === 'completed').length
  const planCount = animeList.filter((a) => a.status === 'plan_to_watch').length

  return (
    <Layout>
      <section className="page-header">
        <div>
          <p className="page-kicker">Your personal watchlist</p>
          <h1 className="page-title">
            Welcome back{profile?.username ? <span className="accent">, {profile.username}</span> : ''}
          </h1>
          <p className="page-subtitle">
            Track what you’re watching, celebrate the completions, and keep your next binge lined up.
          </p>
        </div>
        <div className="page-header-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => { setShowForm((v) => !v); setFormError('') }}
            aria-expanded={showForm}
            aria-controls="add-anime-panel"
          >
            <IconPlus size={18} />
            <span>{showForm ? 'Close form' : 'Add anime'}</span>
          </button>
        </div>
      </section>

      <section className="stats-grid" aria-label="Watchlist stats">
        <div className="stat-card accent-violet">
          <p className="stat-label">Watching</p>
          <p className="stat-value">{watchingCount}</p>
        </div>
        <div className="stat-card accent-pink">
          <p className="stat-label">Completed</p>
          <p className="stat-value">{completedCount}</p>
        </div>
        <div className="stat-card accent-cyan">
          <p className="stat-label">Plan to Watch</p>
          <p className="stat-value">{planCount}</p>
        </div>
        <div className="stat-card accent-gold">
          <p className="stat-label">Total</p>
          <p className="stat-value">{animeList.length}</p>
        </div>
      </section>

      {showForm && (
        <section className="panel" id="add-anime-panel" aria-label="Add anime">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Add to your list</h2>
              <p className="panel-subtitle">Log a title manually. You can refine the details later.</p>
            </div>
          </div>

          {formError && <div className="error-message" role="alert">{formError}</div>}

          <form onSubmit={handleAddAnime}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="anime-title">Anime name *</label>
                <input
                  id="anime-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Frieren: Beyond Journey's End"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="anime-type">Type</label>
                <select
                  id="anime-type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="anime-episodes">Total episodes</label>
                <input
                  id="anime-episodes"
                  type="number"
                  min="0"
                  value={formData.total_episodes}
                  onChange={(e) => setFormData({ ...formData, total_episodes: e.target.value })}
                  placeholder="e.g. 24"
                />
              </div>

              <div className="form-group">
                <label htmlFor="anime-season">Season</label>
                <input
                  id="anime-season"
                  type="text"
                  value={formData.season}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                  placeholder="e.g. Spring"
                />
              </div>

              <div className="form-group">
                <label htmlFor="anime-year">Year</label>
                <input
                  id="anime-year"
                  type="number"
                  min="1900"
                  max="2035"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  placeholder="e.g. 2024"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group full-width">
                <label htmlFor="anime-genres">Genres (comma separated)</label>
                <input
                  id="anime-genres"
                  type="text"
                  value={formData.genres}
                  onChange={(e) => setFormData({ ...formData, genres: e.target.value })}
                  placeholder="Action, Fantasy, Drama"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group full-width">
                <label htmlFor="anime-image">Cover image URL (optional)</label>
                <input
                  id="anime-image"
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Adding...' : 'Add to watchlist'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section aria-label="Your watchlist">
        <div className="list-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter watchlist">
            {FILTER_OPTIONS.map((status) => {
              const count = status.value === 'all'
                ? animeList.length
                : animeList.filter((a) => a.status === status.value).length
              return (
                <button
                  key={status.value}
                  type="button"
                  role="tab"
                  aria-selected={filterStatus === status.value}
                  onClick={() => setFilterStatus(status.value)}
                  className={`filter-tab ${filterStatus === status.value ? 'active' : ''}`}
                >
                  {status.label}
                  <span className="filter-count">{count}</span>
                </button>
              )
            })}
          </div>
          <p className="list-meta">
            Showing {filteredList.length} {filteredList.length === 1 ? 'title' : 'titles'}
          </p>
        </div>

        <div className="anime-list">
          {loadingList ? (
            <div className="empty-state">
              <h3>Loading your list</h3>
              <p>Fetching your anime from the vault...</p>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">
                <IconPlus size={24} />
              </div>
              <h3>{filterStatus === 'all' ? 'Your list is empty' : 'No titles in this filter'}</h3>
              <p>
                {filterStatus === 'all'
                  ? 'Add your first anime and start building a watchlist worth flexing.'
                  : `Nothing marked as "${getStatusLabel(filterStatus)}" yet.`}
              </p>
            </div>
          ) : (
            filteredList.map((anime) => {
              const meta = getMetaLine(anime)
              const detailId = Number(anime.mal_id)
              const hasDetail = Number.isSafeInteger(detailId) && detailId > 0
              return (
                <article key={anime.mal_id ?? anime.id ?? anime.title} className="anime-card">
                  <div className="anime-card-poster">
                    {anime.image_url ? (
                      <img src={anime.image_url} alt={anime.title} className="anime-card-image" loading="lazy" />
                    ) : (
                      <div className="anime-card-placeholder" aria-hidden="true">
                        <span>AT</span>
                      </div>
                    )}
                  </div>

                  <div className="anime-card-content">
                    <div className="anime-card-top">
                      <div className="anime-card-title-wrap">
                        <h3>
                          {hasDetail ? (
                            <Link to={`/anime/${detailId}`}>{anime.title}</Link>
                          ) : (
                            anime.title
                          )}
                        </h3>
                        {meta && <p className="anime-meta-line">{meta}</p>}
                      </div>
                      <span className={`status-badge status-${anime.status || 'plan_to_watch'}`}>
                        <span className="status-dot" aria-hidden="true"></span>
                        {getStatusLabel(anime.status)}
                      </span>
                    </div>

                    <div className="anime-card-controls">
                      <div className="anime-card-meta">
                        <label htmlFor={`status-${anime.mal_id}`}>Status</label>
                        <select
                          id={`status-${anime.mal_id}`}
                          value={anime.status}
                          onChange={(e) => updateStatus(anime.mal_id, e.target.value)}
                          className="status-select"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="anime-card-meta">
                        <label htmlFor={`episodes-${anime.mal_id}`}>Episodes</label>
                        <div className="episode-row">
                          <input
                            id={`episodes-${anime.mal_id}`}
                            type="number"
                            min="0"
                            max={anime.total_episodes || 9999}
                            value={anime.episodes_watched || 0}
                            onChange={(e) => updateEpisodes(anime.mal_id, e.target.value)}
                            className="episode-input"
                          />
                          <span className="episode-total">/ {anime.total_episodes || '?'}</span>
                        </div>
                      </div>

                      <div className="anime-card-meta">
                        <label htmlFor={`score-${anime.mal_id}`}>Score</label>
                        <select
                          id={`score-${anime.mal_id}`}
                          value={anime.score || ''}
                          onChange={(e) => updateScore(anime.mal_id, e.target.value)}
                          className="score-select"
                        >
                          <option value="">No score</option>
                          {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} / 10</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="anime-card-footer">
                      {hasDetail ? (
                        <Link to={`/anime/${detailId}`} className="card-link">
                          <span>View details</span>
                          <IconArrowRight size={14} />
                        </Link>
                      ) : (
                        <span className="card-link-muted">Manual entry</span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFromWatchlist(anime.mal_id)}
                        className="btn-danger"
                        aria-label={`Remove ${anime.title} from watchlist`}
                      >
                        <IconTrash size={14} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </div>
      </section>
    </Layout>
  )
}
