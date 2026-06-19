import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { traduciErrore } from '../lib/dndConstants'

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', password: '', confermaPassword: '', username: '', ruolo: 'giocatore' })
  const [errore, setErrore] = useState('')
  const [successo, setSuccesso] = useState('')
  const [caricamento, setCaricamento] = useState(false)

  function aggiorna(campo, valore) {
    setForm(f => ({ ...f, [campo]: valore }))
  }

  async function handleInvia(e) {
    e.preventDefault()
    setCaricamento(true)
    setErrore('')
    setSuccesso('')

    if (!form.username.trim()) {
      setErrore('Il nome utente è obbligatorio.')
      setCaricamento(false)
      return
    }
    if (form.password.length < 6) {
      setErrore('La password deve contenere almeno 6 caratteri.')
      setCaricamento(false)
      return
    }
    if (form.password !== form.confermaPassword) {
      setErrore('Le password non corrispondono. Riprova.')
      setCaricamento(false)
      return
    }

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { username: form.username, role: form.ruolo }
      }
    })

    if (error) {
      setErrore(traduciErrore(error.message))
    } else {
      setSuccesso('Account creato con successo! Controlla la tua email per confermare la registrazione, poi accedi.')
    }
    setCaricamento(false)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', padding: '1rem' }}>
      <div className="form-card" style={{ maxWidth: 520 }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: 'var(--color-primary-light)', margin: '0 auto 1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32
          }}>
            <i className="ti ti-user-plus" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          </div>
          <h2>Crea il tuo account</h2>
          <p className="form-subtitle">Scegli il tuo ruolo nell'avventura</p>
        </div>

        {errore && <div className="alert alert-error">{errore}</div>}
        {successo && <div className="alert alert-success">{successo}</div>}

        <form onSubmit={handleInvia}>
          <div className="form-group">
            <label>Nome utente</label>
            <input
              className="form-control"
              type="text"
              value={form.username}
              onChange={e => aggiorna('username', e.target.value)}
              placeholder="Il tuo nome da avventuriero"
              required
            />
          </div>
          <div className="form-group">
            <label>Indirizzo email</label>
            <input
              className="form-control"
              type="email"
              value={form.email}
              onChange={e => aggiorna('email', e.target.value)}
              placeholder="avventuriero@esempio.it"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              value={form.password}
              onChange={e => aggiorna('password', e.target.value)}
              placeholder="Minimo 6 caratteri"
              required
            />
          </div>
          <div className="form-group">
            <label>Conferma password</label>
            <input
              className="form-control"
              type="password"
              value={form.confermaPassword}
              onChange={e => aggiorna('confermaPassword', e.target.value)}
              placeholder="Ripeti la password"
              required
            />
          </div>

          <div className="form-group">
            <label>Scegli il tuo ruolo</label>
            <div className="role-selector">
              <div
                className={`role-card ${form.ruolo === 'giocatore' ? 'selected' : ''}`}
                onClick={() => aggiorna('ruolo', 'giocatore')}
              >
                <div className="role-icon">⚔️</div>
                <h3>Giocatore</h3>
                <p>Crea e gestisci il tuo personaggio</p>
              </div>
              <div
                className={`role-card ${form.ruolo === 'master' ? 'selected' : ''}`}
                onClick={() => aggiorna('ruolo', 'master')}
              >
                <div className="role-icon">👑</div>
                <h3>Dungeon Master</h3>
                <p>Gestisci la campagna e i giocatori</p>
              </div>
            </div>
          </div>

          <button className="btn-primary" type="submit" disabled={caricamento}>
            {caricamento ? 'Creazione account in corso...' : 'Crea account'}
          </button>
        </form>

        <p className="form-link">
          Hai già un account? <Link to="/accedi">Accedi qui</Link>
        </p>
      </div>
    </div>
  )
}
