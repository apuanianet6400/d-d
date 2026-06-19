import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { traduciErrore } from '../lib/dndConstants'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errore, setErrore] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  async function handleInvia(e) {
    e.preventDefault()
    setCaricamento(true)
    setErrore('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setErrore(traduciErrore(error.message))
    setCaricamento(false)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="form-card">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: 'var(--color-primary-light)', margin: '0 auto 1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32
          }}>
            <i className="ti ti-shield-half-filled" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          </div>
          <h2>Accedi al portale</h2>
          <p className="form-subtitle">Entra nel tuo regno di D&amp;D</p>
        </div>

        {errore && <div className="alert alert-error">{errore}</div>}

        <form onSubmit={handleInvia}>
          <div className="form-group">
            <label>Indirizzo email</label>
            <input
              className="form-control"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="avventuriero@esempio.it"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={caricamento}>
            {caricamento ? 'Accesso in corso...' : 'Accedi'}
          </button>
        </form>

        <p className="form-link">
          Non hai ancora un account? <Link to="/registrati">Registrati qui</Link>
        </p>
      </div>
    </div>
  )
}
