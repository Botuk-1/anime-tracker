import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { IconSearch, IconArrowRight, IconStar } from '../components/Icons'

const STATUS_LABELS = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
  on_hold: 'On Hold',
  dropped: 'Dropped',
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
  { value: 'plan_to_watch', label: 'Plan to Watch' },
]

function metaLine(anime) {
  return [anime.type, anime.season ? `${anime.season}${anime.year ? ` ${anime.year}` : ''}` : anime.year, anime.genres]
    .filter(Boolean)
    .join(' • ')
}

export default function Browse() {
  const [allAnime, setAllAnime] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    fetchAllAnime()
  }, [])

  async function fetchAllAnime() {
    try {
      const { data, error } = await supabase
        .from('anime_watchlist')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const userIds = [...new Set((data || []).map((a) => a.user_id))]
      let usernameMap = {}
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username')
          .in('id', userIds)

        if (profiles) {
          profiles.forEach((p) => { usernameMap[p.id] = p.username })
        }
      }

      const allWithUsers = (data || []).map((anime) => ({
        ...anime,
        username: usernameMap[anime.user_id] || 'Anonymous'
      }))

      setAllAnime(allWithUsers)
    } catch (err) {
      console.error('Error fetching browse:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredList = allAnime.filter((anime) => {
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch = !q
      || anime.title?.toLowerCase().includes(q)
      || anime.username?.toLowerCase().includes(q)
      || anime.genres?.toLowerCase().includes(q)
    const matchesStatus = filterStatus === 'all' || anime.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const groupedByUser = filteredList.reduce((acc, anime) => {
    const username = anime.username || 'Anonymous'
    if (!acc[username]) acc[username] = []
    acc[username].push(anime)
    return acc
  }, {})

  const groupEntries = Object.entries(groupedByUser)

  return (
    <Layout>
      <section className="page-header">
        <div>
          <p className="page-kicker">Community feed</p>
          <h1 className="page-title">Browse the <span className="accent">community</span></h1>
          <p className="page-subtitle">
            See what other trackers are watching, finishing, and obsessing over.
          </p>
        </div>
      </section>

      <div className="browse-toolbar">
        <div className="search-wrap">
          <IconSearch className="search-icon" size={18} />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, genres, or users..."
            className="search-input"
            aria-label="Search anime titles, genres, or users"
          />
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter community list">
          {FILTERS.map((status) => (
            <button
              key={status.value}
              type="button"
              role="tab"
              aria-selected={filterStatus === status.value}
              onClick={() => setFilterStatus(status.value)}
              className={`filter-tab ${filterStatus === status.value ? 'active' : ''}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      <section className="browse-content" aria-label="Community watchlists">
        {loading ? (
          <div className="empty-state">
            <h3>Loading community picks</h3>
            <p>Gathering what everyone is watching...</p>
          </div>
        ) : groupEntries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon" aria-hidden="true">
              <IconSearch size={22} />
            </div>
            <h3>No matches found</h3>
            <p>Try a different search or filter. The good stuff is probably hiding nearby.</p>
          </div>
        ) : (
          groupEntries.map(([username, userAnime]) => (
            <div key={username} className="user-section">
              <div className="user-section-header">
                <div className="user-avatar" aria-hidden="true">
                  {username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="user-section-name">@{username}</p>
                  <p className="user-section-meta">{userAnime.length} {userAnime.length === 1 ? 'title' : 'titles'} logged</p>
                </div>
              </div>

              <div className="browse-grid">
                {userAnime.map((anime) => {
                  const meta = metaLine(anime)
                  const detailId = Number(anime.mal_id);
                  const hasDetail = Number.isSafeInteger(detailId) && detailId > 0
                  return (
                    <article key={anime.id} className="browse-card">
                      <div className="browse-card-poster">
                        {anime.image_url ? (
                          <img src={anime.image_url} alt={anime.title} className="browse-card-image" loading="lazy" />
                        ) : (
                          <div className="browse-card-placeholder" aria-hidden="true">
                            <span>AT</span>
                          </div>
                        )}
                      </div>

                      <div className="browse-card-content">
                        <div>
                          <h4>
                            {hasDetail ? <Link to={`/anime/${anime.mal_id}`}>{anime.title}</Link> : anime.title}
                          </h4>
                          {meta && <p className="browse-meta">{meta}</p>}
                        </div>

                        <div className="browse-card-footer">
                          <div className="browse-badges">
                            <span className={`status-badge status-${anime.status || 'plan_to_watch'}`}>
                              <span className="status-dot" aria-hidden="true"></span>
                              {STATUS_LABELS[anime.status] || anime.status}
                            </span>
                            {anime.score ? (
                              <span className="score-pill">
                                <IconStar size={13} />
                                {anime.score}/10
                              </span>
                            ) : null}
                            {anime.total_episodes > 0 ? (
                              <span className="eps-pill">{anime.episodes_watched || 0}/{anime.total_episodes} eps</span>
                            ) : null}
                          </div>
                          {hasDetail && (
                            <Link to={`/anime/${anime.mal_id}`} className="card-link" aria-label={`View details for ${anime.title}`}>
                              <span>Details</span>
                              <IconArrowRight size={14} />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          ))
        )}
      </section>
    </Layout>
  )
}
