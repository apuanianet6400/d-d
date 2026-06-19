import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../App'

export default function Topbar() {
  const { profile, disconnetti } = useAuth()
  const navigate = useNavigate()

  async function handleDisconnetti() {
    await disconnetti()
    navigate('/accedi')
  }

  return (
    <nav className="topbar">
      <Link to="/" className="logo">
        <div className="logo-icon">
          <i className="ti ti-shield-half-filled" aria-hidden="true" />
        </div>
        <span className="logo-text">Portale D&D</span>
      </Link>

      <div className="topbar-nav">
        {profile && (
          <>
            <span className="topbar-badge">
              {profile.role === 'master' ? '👑 Dungeon Master' : '⚔️ Avventuriero'}
            </span>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, margin: '0 4px' }}>
              {profile.username}
            </span>
            {profile.role === 'giocatore' && (
              <Link to="/giocatore/scheda">
                <button className="topbar-btn">
                  <i className="ti ti-clipboard-list" /> La mia scheda
                </button>
              </Link>
            )}
            {profile.role === 'master' && (
              <Link to="/master">
                <button className="topbar-btn">
                  <i className="ti ti-crown" /> Pannello Master
                </button>
              </Link>
            )}
            <button className="topbar-btn" onClick={handleDisconnetti}>
              <i className="ti ti-logout" /> Esci
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
