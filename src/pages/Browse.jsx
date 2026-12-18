import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/AuthContext'

const STATUS_LABELS = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
  on_hold: 'On Hold',
  dropped: 'Dropped',
}

export default function Browse() {
  const [allAnime, setAllAnime] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const navigate = useNavigate()

  useEffect(() => {
    fetchAllAnime()
  }, [])

  async function fetchAllAnime() {
    try {
      // Fetch all anime entries
      const { data, error } = await supabase
        .from('anime_watchlist')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      
      // Fetch all usernames for the users who have anime entries
      const userIds = [...new Set((data || []).map(a => a.user_id))]
      let usernameMap = {}
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username')
          .in('id', userIds)
        
        if (profiles) {
          profiles.forEach(p => { usernameMap[p.id] = p.username })
        }
      }
      
      // Attach usernames to anime entries
      const allWithUsers = (data || []).map(anime => ({
        ...anime,
        username: usernameMap[anime.user_id] || 'Anonymous'
      }))
      
      console.log('Browse data:', allWithUsers.length, 'entries')
      setAllAnime(allWithUsers)
    } catch (err) {
      console.error('Error fetching browse:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredList = allAnime.filter(anime => {
    const matchesSearch = !searchQuery || 
      anime.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'all' || anime.status === filterStatus
    return matchesSearch && matchesStatus
  })

  // Group by user for cleaner display
  const groupedByUser = filteredList.reduce((acc, anime) => {
    const username = anime.username || 'Anonymous'
    if (!acc[username]) {
      acc[username] = []
    }
    acc[username].push(anime)
    return acc
  }, {})

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>🌐 Browse Community</h1>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary">
          ← My Watchlist
        </button>
      </header>

      {/* Search & Filter */}
      <section className="browse-controls">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search anime titles..."
          className="search-input-browse"
        />

        <div className="filter-tabs">
          {['all', 'watching', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`filter-tab ${filterStatus === status ? 'active' : ''}`}
            >
              {status === 'all' ? 'All' : STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </section>

      {/* Browse Content */}
      <section className="browse-content">
        {loading ? (
          <p className="loading">Loading...</p>
        ) : Object.keys(groupedByUser).length === 0 ? (
          <div className="empty-state">
            <p>No anime entries yet. Be the first to add one!</p>
          </div>
        ) : (
          Object.entries(groupedByUser).map(([username, userAnime]) => (
            <div key={username} className="user-section">
              <h3 className="user-email-header">@{username}</h3>
              
              {userAnime.map(anime => (
                <div key={anime.id} className="browse-card">
                  {anime.image_url ? (
                    <img src={anime.image_url} alt={anime.title} className="browse-card-image" />
                  ) : (
                    <div className="browse-card-placeholder">🎬</div>
                  )}
                  
                  <div className="browse-card-content">
                    <h4>{anime.title}</h4>
                    
                    {(anime.type || anime.season || anime.year) && (
                      <p className="browse-meta-info">
                        {anime.type && `${anime.type} • `}
                        {anime.season && `${anime.season}${anime.year ? ' ' : ''}`}
                        {anime.year && `${anime.year}`}
                        {anime.genres && ` • ${anime.genres}`}
                      </p>
                    )}

                    <div className="browse-status">
                      <span className={`status-badge status-${anime.status}`}>
                        {STATUS_LABELS[anime.status]}
                      </span>
                      
                      {anime.score && (
                        <span className="score-display">⭐ {anime.score}/10</span>
                      )}

                      {anime.total_episodes > 0 && (
                        <span className="episodes-display">
                          📺 {anime.episodes_watched}/{anime.total_episodes} eps
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </section>
    </div>
  )
}
