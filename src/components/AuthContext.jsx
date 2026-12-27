import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import BrandMark from './BrandMark'

const AuthContext = createContext(null)

function AuthLoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-mark-wrap">
        <span className="loading-orbit" aria-hidden="true" />
        <BrandMark className="loading-mark" size={72} />
      </div>
      <div className="loading-wordmark">AniTrack</div>
      <div className="loading-bar" aria-hidden="true" />
      <p className="loading-sub">Syncing your watchlist...</p>
    </div>
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    }).catch((err) => {
      console.error('Auth error:', err)
      setError(err.message)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setProfile(data || null)
    } catch (err) {
      console.error('Error fetching profile:', err)
    } finally {
      setLoading(false)
    }
  }

  async function updateUsername(newUsername) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: newUsername.trim().toLowerCase() })
        .eq('id', user.id)

      if (error) throw error

      setProfile(prev => ({ ...prev, username: newUsername.trim().toLowerCase() }))
    } catch (err) {
      console.error('Error updating username:', err)
      throw err
    }
  }

  async function signOut() {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  const value = { user, profile, loading, error, updateUsername, signOut }

  return (
    <AuthContext.Provider value={value}>
      {loading ? <AuthLoadingScreen /> : children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
