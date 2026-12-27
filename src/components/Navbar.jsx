import { NavLink, Link } from 'react-router-dom'
import { useAuth } from './AuthContext'
import BrandMark from './BrandMark'
import { IconHome, IconCompass, IconUser, IconLogout } from './Icons'

export default function Navbar() {
  const { profile, signOut } = useAuth()

  return (
    <header className="navbar">
      <Link to="/dashboard" className="brand" aria-label="AniTrack home">
        <BrandMark className="brand-mark" />
        <span className="brand-name">AniTrack</span>
      </Link>

      <nav className="nav-links" aria-label="Primary">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <IconHome className="nav-icon" />
          <span>My List</span>
        </NavLink>
        <NavLink to="/browse" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <IconCompass className="nav-icon" />
          <span>Browse</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <IconUser className="nav-icon" />
          <span>Profile</span>
        </NavLink>
      </nav>

      <div className="nav-right">
        {profile?.username && <span className="nav-user" title={`@${profile.username}`}>@{profile.username}</span>}
        <button type="button" onClick={signOut} className="nav-logout">
          <IconLogout size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  )
}
