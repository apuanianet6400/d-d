import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../App'

export default function PlayerDashboard() {
  const { profile, user } = useAuth()
  const [scheda, setScheda] = useState(null)
  const [immaginiCondivise, setImmaginiCondivise] = useState([])
  const [disegniCondivisi, setDisegniCondivisi] = useState([])
  const [caricamento, setCaricamento] = useState(true)

  useEffect(() => {
    caricaDati()
  }, [user])

  async function caricaDati() {
    setCaricamento(true)
    const [schedaRes, immaginiRes, disegniRes] = await Promise.all([
      supabase.from('character_sheets').select('*').eq('player_id', user.id).single(),
      supabase.from('shared_images').select('*').eq('is_visible_to_players', true).order('created_at', { ascending: false }),
      supabase.from('master_drawings').select('*').eq('is_visible_to_players', true).order('created_at', { ascending: false }),
    ])
    setScheda(schedaRes.data)
    setImmaginiCondivise(immaginiRes.data || [])
    setDisegniCondivisi(disegniRes.data || [])
    setCaricamento(false)
  }

  if (caricamento) return (
    <div className="loading">
      <div className="spinner" />
      <p>Caricamento in corso...</p>
    </div>
  )

  return (
    <div>
      <div className="page-header">
        <h1>Benvenuto, {profile?.username}!</h1>
        <p>Il tuo spazio da avventuriero — pronto per la prossima impresa?</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Riepilogo scheda personaggio */}
        <div style={{
          background: 'white', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)', padding: '1.25rem'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 15, color: 'var(--color-primary-dark)' }}>
              📜 {scheda ? scheda.name || 'Personaggio senza nome' : 'Nessun personaggio creato'}
            </h3>
            <Link to="/giocatore/scheda">
              <button className="btn-secondary">
                {scheda ? 'Modifica scheda →' : 'Crea personaggio →'}
              </button>
            </Link>
          </div>
          {scheda ? (
            <div>
              {[
                { etichetta: 'Razza',       valore: scheda.race || '—' },
                { etichetta: 'Classe',      valore: scheda.class || '—' },
                { etichetta: 'Livello',     valore: scheda.level },
                { etichetta: 'Punti Ferita',valore: `${scheda.current_hp} / ${scheda.max_hp}` },
                { etichetta: 'Classe Armatura', valore: scheda.armor_class },
                { etichetta: 'Allineamento',valore: scheda.alignment || '—' },
              ].map(r => (
                <div key={r.etichetta} className="player-stat">
                  <span style={{ color: 'var(--color-text-muted)' }}>{r.etichetta}</span>
                  <span style={{
                    fontWeight: 500,
                    color: r.etichetta === 'Punti Ferita' && scheda.current_hp < scheda.max_hp / 3
                      ? 'var(--color-danger)' : 'inherit'
                  }}>{r.valore}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, lineHeight: 1.6 }}>
              Non hai ancora creato il tuo personaggio.<br />
              Clicca su <strong>Crea personaggio</strong> per iniziare l'avventura!
            </p>
          )}
        </div>

        {/* Guida rapida */}
        <div style={{
          background: 'white', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)', padding: '1.25rem'
        }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 15, color: 'var(--color-primary-dark)', marginBottom: 12 }}>
            🎲 Come funziona il portale
          </h3>
          <ul style={{ paddingLeft: 16, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 2 }}>
            <li>Compila la tua scheda personaggio dalla voce nel menù</li>
            <li>Aggiorna i Punti Ferita e le risorse durante ogni sessione</li>
            <li>Il Dungeon Master gestisce la campagna e può modificare le schede</li>
            <li>Le immagini e i disegni condivisi dal DM appaiono qui sotto</li>
            <li>Salva sempre la scheda dopo le modifiche con il tasto in basso</li>
          </ul>
        </div>
      </div>

      {/* Materiali condivisi dal Master */}
      {(immaginiCondivise.length > 0 || disegniCondivisi.length > 0) ? (
        <div>
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: 18, color: 'var(--color-primary-dark)' }}>
              🗺️ Materiali condivisi dal Dungeon Master
            </h2>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              Immagini e disegni condivisi per la vostra avventura
            </p>
          </div>

          {immaginiCondivise.length > 0 && (
            <>
              <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 8, color: 'var(--color-text-muted)' }}>
                Immagini
              </h3>
              <div className="image-grid" style={{ marginBottom: 20 }}>
                {immaginiCondivise.map(img => (
                  <div key={img.id} style={{
                    background: 'white', border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)', overflow: 'hidden'
                  }}>
                    <img
                      src={img.image_url} alt={img.title}
                      style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none' }}
                    />
                    <div style={{ padding: '8px 10px' }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{img.title}</div>
                      {img.description && (
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                          {img.description}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {disegniCondivisi.length > 0 && (
            <>
              <h3 style={{ fontSize: 14, fontWeight: 500, marginBottom: 8, color: 'var(--color-text-muted)' }}>
                Disegni e mappe
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px,1fr))', gap: 10 }}>
                {disegniCondivisi.map(d => (
                  <div key={d.id} style={{
                    background: 'white', border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)', overflow: 'hidden'
                  }}>
                    {d.canvas_data?.imageData && (
                      <img src={d.canvas_data.imageData} alt={d.title}
                        style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
                    )}
                    <div style={{ padding: '8px 10px', fontSize: 13, fontWeight: 500 }}>
                      🖼️ {d.title}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div style={{
          textAlign: 'center', padding: '3rem', background: 'white',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)'
        }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🏰</div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            Il Dungeon Master non ha ancora condiviso immagini o disegni.<br />
            Attendi la prossima sessione di gioco!
          </p>
        </div>
      )}
    </div>
  )
}
