import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AnimeDetail() {
  const { malId } = useParams()
  const navigate = useNavigate()
  
  const [anime, setAnime] = useState(null)
  const [watchlistEntry, setWatchlistEntry] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnimeDetail()
  }, [malId])

  async function fetchAnimeDetail() {
    try {
      // Fetch anime details from Jikan API
      const response = await fetch(`https://api.jikan.moe/v4/anime/${malId}`)
      const data = await response.json()
      setAnime(data.data)

      // Fetch watchlist entry
      if (supabase) {
        const { data: entry } = await supabase
          .from('anime_watchlist')
          .select('*')
          .eq('mal_id', malId)
          .single()
        
        setWatchlistEntry(entry)
      }
    } catch (err) {
      console.error('Error fetching anime detail:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading...</div>
  if (!anime) return <div className="error-message">Anime not found</div>

  const statusLabels = {
    plan_to_watch: 'Plan to Watch',
    watching: 'Currently Watching',
    completed: 'Completed',
    on_hold: 'On Hold',
    dropped: 'Dropped',
  }

  return (
    <div className="anime-detail">
      <button onClick={() => navigate('/dashboard')} className="btn-back">
        ← Back to Dashboard
      </button>

      <div className="detail-card">
        <div className="detail-header">
          <img src={anime.images?.jpg?.large_image_url || ''} alt={anime.title} className="detail-image" />
          <div className="detail-info">
            <h1>{anime.title_english || anime.title}</h1>
            
            {watchlistEntry && (
              <div className="detail-status-badge">
                Status: {statusLabels[watchlistEntry.status] || watchlistEntry.status}
                {watchlistEntry.score && ` • Score: ${watchlistEntry.score}/10`}
              </div>
            )}

            <div className="detail-meta">
              <span>Type: {anime.type}</span>
              <span>Episodes: {anime.episodes || 'Unknown'}</span>
              <span>Status: {anime.status}</span>
              <span>Rating: {anime.rating}</span>
            </div>

            {anime.genres && anime.genres.length > 0 && (
              <div className="detail-genres">
                {anime.genres.map(g => (
                  <span key={g.mal_id} className="genre-tag">{g.name}</span>
                ))}
              </div>
            )}

            {anime.trailer?.url && (
              <a href={anime.trailer.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Watch Trailer
              </a>
            )}
          </div>
        </div>

        {anime.synopsis && (
          <section className="detail-section">
            <h2>Synopsis</h2>
            <p>{anime.synopsis}</p>
          </section>
        )}

        {anime.background && (
          <section className="detail-section">
            <h2>Background</h2>
            <p>{anime.background}</p>
          </section>
        )}

        {watchlistEntry && watchlistEntry.episodes_watched > 0 && (
          <section className="detail-section progress-section">
            <h2>Your Progress</h2>
            <div className="progress-bar-container">
              <div 
                className="progress-bar"
                style={{ width: `${Math.min((watchlistEntry.episodes_watched / (anime.episodes || 1)) * 100, 100)}%` }}
              />
            </div>
            <p>{watchlistEntry.episodes_watched} / {anime.episodes || '?'} episodes watched</p>
          </section>
        )}
      </div>
    </div>
  )
}
