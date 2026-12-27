import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../components/AuthContext'
import Layout from '../components/Layout'
import { IconArrowLeft, IconExternalLink, IconStar } from '../components/Icons'

const STATUS_LABELS = {
  plan_to_watch: 'Plan to Watch',
  watching: 'Watching',
  completed: 'Completed',
  on_hold: 'On Hold',
  dropped: 'Dropped',
}

const JIKAN_TIMEOUT_MS = 12000

function normalizeMalId(value) {
  const raw = String(value ?? '').trim()
  if (!/^\d+$/.test(raw)) return null
  const n = Number(raw)
  if (!Number.isSafeInteger(n) || n <= 0) return null
  return n
}

async function fetchJsonWithTimeout(url, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    return response
  } finally {
    clearTimeout(timer)
  }
}

export default function AnimeDetail() {
  const { malId } = useParams()
  const { user } = useAuth()

  const [anime, setAnime] = useState(null)
  const [watchlistEntry, setWatchlistEntry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchAnimeDetail() {
      const safeMalId = normalizeMalId(malId)
      setLoading(true)
      setLoadError('')
      setAnime(null)
      setWatchlistEntry(null)

      if (!safeMalId) {
        setLoadError('This detail link is invalid.')
        setLoading(false)
        return
      }

      try {
        const response = await fetchJsonWithTimeout(
          `https://api.jikan.moe/v4/anime/${safeMalId}`,
          JIKAN_TIMEOUT_MS
        )

        if (response.status === 404) {
          if (!cancelled) {
            setAnime(null)
            setLoadError('We could not find details for this title on MyAnimeList.')
          }
          return
        }

        if (!response.ok) {
          throw new Error(`Anime request failed (${response.status})`)
        }

        const data = await response.json()
        if (cancelled) return
        setAnime(data?.data || null)
      } catch (err) {
        console.error('Error fetching anime detail:', err)
        if (!cancelled) {
          const isTimeout = err?.name === 'AbortError'
          setLoadError(
            isTimeout
              ? 'Loading took too long. Please try again.'
              : 'Could not load this anime right now.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAnimeDetail()
    return () => { cancelled = true }
  }, [malId])

  // Fetch the user's watchlist entry separately so a slow/misconfigured Supabase
  // call can't trap the page in the loading state. *sigh*
  useEffect(() => {
    let cancelled = false
    const safeMalId = normalizeMalId(malId)

    async function fetchWatchlistEntry() {
      if (!supabase || !user || !safeMalId) {
        setWatchlistEntry(null)
        return
      }

      try {
        const { data: entry, error } = await supabase
          .from('anime_watchlist')
          .select('*')
          .eq('mal_id', safeMalId)
          .eq('user_id', user.id)
          .maybeSingle()

        if (cancelled) return
        if (error) {
          console.warn('Could not load watchlist entry for detail page:', error.message)
          setWatchlistEntry(null)
          return
        }
        setWatchlistEntry(entry || null)
      } catch (err) {
        if (!cancelled) {
          console.warn('Could not load watchlist entry for detail page:', err)
          setWatchlistEntry(null)
        }
      }
    }

    fetchWatchlistEntry()
    return () => { cancelled = true }
  }, [malId, user])

  if (loading) {
    return (
      <Layout>
        <div className="detail-empty">
          <h2>Loading anime details</h2>
          <p>Pulling the good stuff from the archive...</p>
        </div>
      </Layout>
    )
  }

  if (!anime) {
    return (
      <Layout>
        <div className="detail-empty">
          <h2>Anime not found</h2>
          <p>{loadError || 'We could not find details for this title.'}</p>
          <Link to="/dashboard" className="btn-secondary">
            <IconArrowLeft size={16} />
            <span>Back to dashboard</span>
          </Link>
        </div>
      </Layout>
    )
  }

  const title = anime.title_english || anime.title
  const image = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || ''
  const synopsis = anime.synopsis ? anime.synopsis.replace(/\n\[Written by MAL Rewrite\]$/, '') : ''
  const progress = watchlistEntry?.episodes_watched || 0
  const total = anime.episodes || watchlistEntry?.total_episodes || 0
  const progressPercent = total > 0 ? Math.min((progress / total) * 100, 100) : 0

  return (
    <Layout>
      <div className="detail-page">
        <Link to="/dashboard" className="back-link">
          <IconArrowLeft size={16} />
          <span>Back to watchlist</span>
        </Link>

        <section className="detail-hero">
          <div className="detail-poster-wrap">
            {image ? (
              <img src={image} alt={title} className="detail-poster" />
            ) : (
              <div className="detail-poster-placeholder" aria-hidden="true">
                <span>AT</span>
              </div>
            )}
          </div>

          <div className="detail-main">
            <p className="detail-kicker">Anime details</p>
            <h1 className="detail-title">{title}</h1>
            {anime.title && anime.title !== title && (
              <p className="detail-title-jp">{anime.title}</p>
            )}

            <div className="detail-badges">
              {watchlistEntry?.status && (
                <span className={`status-badge status-${watchlistEntry.status}`}>
                  <span className="status-dot" aria-hidden="true"></span>
                  {STATUS_LABELS[watchlistEntry.status] || watchlistEntry.status}
                </span>
              )}
              {anime.score ? (
                <span className="detail-chip score">
                  <IconStar size={14} />
                  <strong>{anime.score}</strong>
                  <span>MAL score</span>
                </span>
              ) : null}
              {anime.type && <span className="detail-chip"><strong>{anime.type}</strong></span>}
              {anime.episodes ? <span className="detail-chip">{anime.episodes} episodes</span> : null}
              {anime.year ? <span className="detail-chip">{anime.year}</span> : null}
              {anime.status && <span className="detail-chip">{anime.status}</span>}
            </div>

            {anime.genres?.length > 0 && (
              <div className="detail-genres" aria-label="Genres">
                {anime.genres.map((g) => (
                  <span key={g.mal_id} className="genre-tag">{g.name}</span>
                ))}
              </div>
            )}

            {synopsis && (
              <div className="detail-synopsis">
                <p>{synopsis}</p>
              </div>
            )}

            <div className="detail-actions">
              {anime.trailer?.url && (
                <a href={anime.trailer.url} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <span>Watch trailer</span>
                  <IconExternalLink size={16} />
                </a>
              )}
              {anime.url && (
                <a href={anime.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  <span>View on MAL</span>
                </a>
              )}
            </div>
          </div>
        </section>

        <div className="detail-grid">
          <section className="detail-panel">
            <h2>At a glance</h2>
            <div className="detail-facts">
              <div className="fact">
                <span className="fact-label">Format</span>
                <span className="fact-value">{anime.type || 'Unknown'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Episodes</span>
                <span className="fact-value">{anime.episodes || 'Unknown'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Status</span>
                <span className="fact-value">{anime.status || 'Unknown'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Rating</span>
                <span className="fact-value">{anime.rating || 'Unknown'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Studios</span>
                <span className="fact-value">{anime.studios?.length ? anime.studios.map((s) => s.name).join(', ') : 'Unknown'}</span>
              </div>
              <div className="fact">
                <span className="fact-label">Season</span>
                <span className="fact-value">
                  {anime.season ? `${anime.season} ${anime.year || ''}`.trim() : (anime.year || 'Unknown')}
                </span>
              </div>
            </div>
          </section>

          <section className="detail-panel">
            <h2>Your tracking</h2>
            {watchlistEntry ? (
              <>
                <p style={{ marginBottom: '16px' }}>
                  <span className={`status-badge status-${watchlistEntry.status}`}>
                    <span className="status-dot" aria-hidden="true"></span>
                    {STATUS_LABELS[watchlistEntry.status] || watchlistEntry.status}
                  </span>
                  {watchlistEntry.score ? <span style={{ marginLeft: '10px', color: '#fcd88a', fontWeight: 600 }}>Score: {watchlistEntry.score}/10</span> : null}
                </p>
                <div className="progress-block">
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
                  </div>
                  <div className="progress-label">
                    <span>{progress} / {total || '?'} episodes watched</span>
                    <span>{total > 0 ? `${Math.round(progressPercent)}%` : 'In progress'}</span>
                  </div>
                </div>
              </>
            ) : (
              <p>This title isn’t in your watchlist yet. Add it from your dashboard to track progress here.</p>
            )}

            {anime.background && (
              <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <p className="fact-label" style={{ marginBottom: '8px' }}>Background</p>
                <p>{anime.background}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  )
}
