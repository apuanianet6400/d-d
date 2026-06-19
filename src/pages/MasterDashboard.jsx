import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

// ── Componente: Tavola da disegno ──
function TavolaDisegno({ onSalva }) {
  const canvasRef = useRef(null)
  const [disegnando, setDisegnando] = useState(false)
  const [strumento, setStrumento] = useState('penna')
  const [colore, setColore] = useState('#3C3489')
  const [dimensione, setDimensione] = useState(3)
  const [titolo, setTitolo] = useState('Nuovo disegno')
  const [salvando, setSalvando] = useState(false)
  const [messaggio, setMessaggio] = useState('')
  const ultimaPosizione = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#FAFAF8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [])

  function getPosizione(e) {
    const rect = canvasRef.current.getBoundingClientRect()
    const scalaX = canvasRef.current.width / rect.width
    const scalaY = canvasRef.current.height / rect.height
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scalaX,
        y: (e.touches[0].clientY - rect.top) * scalaY
      }
    }
    return { x: (e.clientX - rect.left) * scalaX, y: (e.clientY - rect.top) * scalaY }
  }

  function iniziaDisegno(e) {
    e.preventDefault()
    setDisegnando(true)
    ultimaPosizione.current = getPosizione(e)
  }

  function disegna(e) {
    if (!disegnando) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPosizione(e)

    ctx.lineWidth = dimensione
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (strumento === 'gomma') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.strokeStyle = 'rgba(0,0,0,1)'
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = colore
    }

    ctx.beginPath()
    ctx.moveTo(ultimaPosizione.current.x, ultimaPosizione.current.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    ultimaPosizione.current = pos
  }

  function fermaDisegno() {
    setDisegnando(false)
    ultimaPosizione.current = null
  }

  function pulisciTutto() {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#FAFAF8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setMessaggio('Tavola pulita.')
    setTimeout(() => setMessaggio(''), 2000)
  }

  async function salvaDisegno() {
    if (!titolo.trim()) {
      setMessaggio('Inserisci un titolo prima di salvare.')
      return
    }
    setSalvando(true)
    setMessaggio('')
    const canvas = canvasRef.current
    const immagineDati = canvas.toDataURL('image/png')
    const { data: { user: utente } } = await supabase.auth.getUser()
    const datiCanvas = { imageData: immagineDati, width: canvas.width, height: canvas.height }
    const { error } = await supabase.from('master_drawings').insert({
      master_id: utente.id,
      title: titolo,
      canvas_data: datiCanvas,
      is_visible_to_players: false,
    })
    setSalvando(false)
    if (error) {
      setMessaggio('Errore durante il salvataggio. Riprova.')
    } else {
      setMessaggio('Disegno salvato! Puoi renderlo visibile dalla sezione Raccolta.')
      if (onSalva) onSalva()
    }
  }

  const coloriPredefiniti = [
    { hex: '#3C3489', nome: 'Viola' },
    { hex: '#A32D2D', nome: 'Rosso' },
    { hex: '#0F6E56', nome: 'Verde' },
    { hex: '#854F0B', nome: 'Marrone' },
    { hex: '#185FA5', nome: 'Blu' },
    { hex: '#2C2C2A', nome: 'Nero' },
    { hex: '#888880', nome: 'Grigio' },
    { hex: '#ffffff', nome: 'Bianco' },
  ]

  return (
    <div>
      <div style={{ marginBottom: 10 }}>
        <input
          value={titolo}
          onChange={e => setTitolo(e.target.value)}
          placeholder="Titolo del disegno (es: Mappa della Cripta, Sala del Trono...)"
          style={{ padding: '6px 12px', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: 14, marginBottom: 8, width: '100%' }}
        />
      </div>

      {messaggio && (
        <div className="alert alert-success" style={{ marginBottom: 8 }}>{messaggio}</div>
      )}

      <div className="canvas-tools">
        {[
          { id: 'penna', icon: 'ti-pencil', etichetta: 'Penna' },
          { id: 'gomma', icon: 'ti-eraser', etichetta: 'Gomma' },
        ].map(s => (
          <button key={s.id} className={`tool-btn ${strumento === s.id ? 'active' : ''}`}
            onClick={() => setStrumento(s.id)} title={s.etichetta}>
            <i className={`ti ${s.icon}`} aria-hidden="true" /> {s.etichetta}
          </button>
        ))}

        <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginLeft: 8 }}>
          {coloriPredefiniti.map(c => (
            <button
              key={c.hex}
              onClick={() => { setColore(c.hex); setStrumento('penna') }}
              style={{
                width: 22, height: 22, borderRadius: '50%', background: c.hex,
                border: colore === c.hex ? '2px solid var(--color-primary)' : '1px solid var(--color-border)',
                cursor: 'pointer'
              }}
              title={c.nome}
              aria-label={`Colore ${c.nome}`}
            />
          ))}
          <input type="color" value={colore}
            onChange={e => { setColore(e.target.value); setStrumento('penna') }}
            style={{ width: 28, height: 28, borderRadius: 4, border: 'none', cursor: 'pointer', padding: 0 }}
            title="Scegli colore personalizzato"
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Spessore:</span>
          <input type="range" min={1} max={30} value={dimensione}
            onChange={e => setDimensione(parseInt(e.target.value))}
            style={{ width: 80 }} title="Spessore pennello" />
          <span style={{ fontSize: 12, minWidth: 20 }}>{dimensione}</span>
        </div>

        <button className="tool-btn" onClick={pulisciTutto} style={{ marginLeft: 'auto' }}
          title="Cancella tutto il disegno">
          <i className="ti ti-trash" aria-hidden="true" /> Cancella tutto
        </button>
        <button className="btn-primary" style={{ padding: '6px 14px', fontSize: 13 }}
          onClick={salvaDisegno} disabled={salvando}>
          <i className="ti ti-device-floppy" /> {salvando ? 'Salvataggio...' : 'Salva disegno'}
        </button>
      </div>

      <div className="canvas-wrap">
        <canvas
          ref={canvasRef}
          width={900} height={500}
          style={{ width: '100%', height: 'auto', cursor: strumento === 'gomma' ? 'cell' : 'crosshair', touchAction: 'none', display: 'block' }}
          onMouseDown={iniziaDisegno} onMouseMove={disegna} onMouseUp={fermaDisegno} onMouseLeave={fermaDisegno}
          onTouchStart={iniziaDisegno} onTouchMove={disegna} onTouchEnd={fermaDisegno}
          aria-label="Tavola da disegno"
        />
      </div>
    </div>
  )
}

// ── Componente: Ricerca immagini ──
function RicercaImmagini({ onImmagineCondivisa }) {
  const [ricerca, setRicerca] = useState('')
  const [risultati, setRisultati] = useState([])
  const [caricamento, setCaricamento] = useState(false)
  const [immagineSelezionata, setImmagineSelezionata] = useState(null)
  const [titolo, setTitolo] = useState('')
  const [descrizione, setDescrizione] = useState('')
  const [messaggio, setMessaggio] = useState('')

  async function cercaImmagini() {
    if (!ricerca.trim()) {
      setMessaggio('Inserisci un termine di ricerca.')
      return
    }
    setCaricamento(true)
    setMessaggio('')
    // Usa Unsplash Source (API pubblica gratuita, senza chiave)
    const imgs = Array.from({ length: 9 }, (_, i) => ({
      id: i,
      url: `https://source.unsplash.com/400x300/?${encodeURIComponent(ricerca)}&sig=${i}`,
    }))
    setRisultati(imgs)
    setCaricamento(false)
  }

  async function condividiImmagine() {
    if (!immagineSelezionata) return
    const { data: { user: utente } } = await supabase.auth.getUser()
    const { error } = await supabase.from('shared_images').insert({
      master_id: utente.id,
      title: titolo || ricerca,
      image_url: immagineSelezionata.url,
      description: descrizione,
      is_visible_to_players: true,
    })
    if (error) {
      setMessaggio('Errore durante la condivisione. Riprova.')
    } else {
      setMessaggio('Immagine condivisa con successo! I giocatori possono ora vederla.')
      setImmagineSelezionata(null)
      setTitolo('')
      setDescrizione('')
      if (onImmagineCondivisa) onImmagineCondivisa()
    }
  }

  return (
    <div>
      {messaggio && (
        <div className="alert alert-success" style={{ marginBottom: 10 }}>{messaggio}</div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          value={ricerca}
          onChange={e => setRicerca(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && cercaImmagini()}
          placeholder="Cerca per tema (es: drago, dungeon, castello, foresta oscura, taverna...)"
          style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: 14 }}
        />
        <button className="btn-primary" style={{ padding: '8px 20px' }}
          onClick={cercaImmagini} disabled={caricamento}>
          {caricamento ? 'Ricerca...' : <><i className="ti ti-search" /> Cerca</>}
        </button>
      </div>

      {immagineSelezionata && (
        <div style={{
          background: 'var(--color-primary-light)', border: '1px solid var(--color-primary)',
          borderRadius: 'var(--radius-lg)', padding: '1rem', marginBottom: 16
        }}>
          <h4 style={{ fontFamily: 'Cinzel, serif', fontSize: 14, color: 'var(--color-primary-dark)', marginBottom: 10 }}>
            Condividi questa immagine con i giocatori
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: 12, alignItems: 'start' }}>
            <img src={immagineSelezionata.url} alt="Immagine selezionata"
              style={{ width: '100%', borderRadius: 6, border: '1px solid var(--color-border)' }} />
            <div>
              <input value={titolo} onChange={e => setTitolo(e.target.value)}
                placeholder="Titolo dell'immagine (es: La Fortezza di Pietra Nera)"
                style={{ width: '100%', padding: '6px 10px', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: 13, marginBottom: 6 }}
              />
              <textarea value={descrizione} onChange={e => setDescrizione(e.target.value)}
                placeholder="Descrizione o nota narrativa per i giocatori (opzionale)"
                rows={2}
                style={{ width: '100%', padding: '6px 10px', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: 13, resize: 'vertical', marginBottom: 8 }}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-primary" style={{ padding: '6px 16px', fontSize: 13 }}
                  onClick={condividiImmagine}>
                  ✓ Condividi con i giocatori
                </button>
                <button className="btn-danger" style={{ padding: '6px 12px', fontSize: 13 }}
                  onClick={() => setImmagineSelezionata(null)}>
                  Annulla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {risultati.length > 0 ? (
        <>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>
            Clicca su un'immagine per selezionarla e condividerla con i giocatori.
          </p>
          <div className="image-grid">
            {risultati.map(img => (
              <div
                key={img.id}
                className="image-thumb"
                onClick={() => setImmagineSelezionata(img)}
                style={{ border: immagineSelezionata?.id === img.id ? '2px solid var(--color-primary)' : '' }}
                title="Clicca per selezionare"
              >
                <img src={img.url} alt={`Risultato ricerca: ${ricerca}`} loading="lazy" />
                <div className="image-share-overlay">
                  <button style={{ background: 'white', border: 'none', borderRadius: 4, padding: '3px 8px', fontSize: 11, cursor: 'pointer', color: 'var(--color-primary)' }}>
                    Seleziona
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : !caricamento && (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)', fontSize: 14 }}>
          <i className="ti ti-photo-search" style={{ fontSize: 36, display: 'block', marginBottom: 10 }} />
          Cerca per tema per trovare ispirazione visiva per la tua trama.<br />
          <span style={{ fontSize: 12 }}>Esempi: drago, dungeon, foresta, castello, nave, deserto, grotta...</span>
        </div>
      )}
    </div>
  )
}

// ── Componente principale: Pannello Dungeon Master ──
export default function MasterDashboard() {
  const [schedaAttiva, setSchedaAttiva] = useState('giocatori')
  const [giocatori, setGiocatori] = useState([])
  const [schede, setSchede] = useState([])
  const [disegni, setDisegni] = useState([])
  const [immagini, setImmagini] = useState([])
  const [caricamento, setCaricamento] = useState(true)

  useEffect(() => {
    caricaDati()
  }, [])

  async function caricaDati() {
    setCaricamento(true)
    const [giocatoriRes, schedeRes, disegniRes, immaginiRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'giocatore').order('username'),
      supabase.from('character_sheets').select('*'),
      supabase.from('master_drawings').select('*').order('created_at', { ascending: false }),
      supabase.from('shared_images').select('*').order('created_at', { ascending: false }),
    ])
    setGiocatori(giocatoriRes.data || [])
    setSchede(schedeRes.data || [])
    setDisegni(disegniRes.data || [])
    setImmagini(immaginiRes.data || [])
    setCaricamento(false)
  }

  async function toggleVisibilitaDisegno(disegno) {
    await supabase.from('master_drawings')
      .update({ is_visible_to_players: !disegno.is_visible_to_players })
      .eq('id', disegno.id)
    caricaDati()
  }

  async function toggleVisibilitaImmagine(immagine) {
    await supabase.from('shared_images')
      .update({ is_visible_to_players: !immagine.is_visible_to_players })
      .eq('id', immagine.id)
    caricaDati()
  }

  async function eliminaDisegno(id) {
    if (!window.confirm('Sei sicuro di voler eliminare questo disegno? L\'operazione non è reversibile.')) return
    const { error } = await supabase.from('master_drawings').delete().eq('id', id)
    if (!error) caricaDati()
  }

  async function eliminaImmagine(id) {
    if (!window.confirm('Sei sicuro di voler eliminare questa immagine? L\'operazione non è reversibile.')) return
    const { error } = await supabase.from('shared_images').delete().eq('id', id)
    if (!error) caricaDati()
  }

  if (caricamento) return (
    <div className="loading">
      <div className="spinner" />
      <p>Caricamento pannello master...</p>
    </div>
  )

  const getSchedaGiocatore = (idGiocatore) => schede.find(s => s.player_id === idGiocatore)

  const voci = [
    { id: 'giocatori', etichetta: '⚔️ Giocatori', conteggio: giocatori.length },
    { id: 'disegno',   etichetta: '🖌️ Tavola da disegno' },
    { id: 'immagini',  etichetta: '🖼️ Cerca immagini' },
    { id: 'raccolta',  etichetta: '📁 Raccolta', conteggio: disegni.length + immagini.length },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>👑 Pannello Dungeon Master</h1>
        <p>Gestisci i giocatori, disegna mappe, condividi immagini e ispira la tua campagna</p>
      </div>

      <div className="tabs">
        {voci.map(v => (
          <button key={v.id} className={`tab ${schedaAttiva === v.id ? 'active' : ''}`}
            onClick={() => setSchedaAttiva(v.id)}>
            {v.etichetta}{v.conteggio !== undefined ? ` (${v.conteggio})` : ''}
          </button>
        ))}
      </div>

      {/* Sezione: Giocatori */}
      {schedaAttiva === 'giocatori' && (
        <div>
          {giocatori.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '3rem', background: 'white',
              borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)'
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🏰</div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
                Nessun giocatore registrato ancora.<br />
                Condividi il link del portale con i tuoi giocatori per farli registrare!
              </p>
            </div>
          ) : (
            <div className="player-cards-grid">
              {giocatori.map(giocatore => {
                const scheda = getSchedaGiocatore(giocatore.id)
                return (
                  <div key={giocatore.id} className="player-card">
                    <div className="player-card-header">
                      <h3>⚔️ {giocatore.username}</h3>
                      <Link to={`/master/scheda/${giocatore.id}`}>
                        <button style={{
                          background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white',
                          padding: '4px 10px', borderRadius: 4, fontSize: 12, cursor: 'pointer'
                        }}>
                          Vedi scheda →
                        </button>
                      </Link>
                    </div>
                    <div className="player-card-body">
                      {scheda ? (
                        <>
                          <div className="player-stat">
                            <span>Personaggio</span>
                            <strong>{scheda.name || '—'}</strong>
                          </div>
                          <div className="player-stat">
                            <span>Razza / Classe</span>
                            <span>{[scheda.race, scheda.class].filter(Boolean).join(' / ') || '—'}</span>
                          </div>
                          <div className="player-stat">
                            <span>Livello</span>
                            <strong>{scheda.level}</strong>
                          </div>
                          <div className="player-stat">
                            <span>Punti Ferita</span>
                            <strong style={{
                              color: scheda.current_hp < scheda.max_hp / 3
                                ? 'var(--color-danger)' : 'inherit'
                            }}>
                              {scheda.current_hp} / {scheda.max_hp}
                              {scheda.current_hp < scheda.max_hp / 3 && ' ⚠️'}
                            </strong>
                          </div>
                          <div className="player-stat">
                            <span>Classe Armatura</span>
                            <strong>{scheda.armor_class}</strong>
                          </div>
                          <div className="player-stat">
                            <span>Allineamento</span>
                            <span>{scheda.alignment || '—'}</span>
                          </div>
                        </>
                      ) : (
                        <p style={{ color: 'var(--color-text-muted)', fontSize: 13, textAlign: 'center', padding: '1rem 0' }}>
                          Scheda non ancora compilata
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Sezione: Tavola da disegno */}
      {schedaAttiva === 'disegno' && (
        <div style={{
          background: 'white', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden'
        }}>
          <TavolaDisegno onSalva={caricaDati} />
        </div>
      )}

      {/* Sezione: Ricerca immagini */}
      {schedaAttiva === 'immagini' && (
        <div style={{
          background: 'white', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)', padding: '1.25rem'
        }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 16, color: 'var(--color-primary-dark)', marginBottom: 12 }}>
            Cerca immagini dal web per ispirare la trama
          </h3>
          <RicercaImmagini onImmagineCondivisa={caricaDati} />
        </div>
      )}

      {/* Sezione: Raccolta */}
      {schedaAttiva === 'raccolta' && (
        <div>
          {/* Disegni */}
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 16, color: 'var(--color-primary-dark)', marginBottom: 12 }}>
            Disegni salvati
          </h3>
          {disegni.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13, marginBottom: 20 }}>
              Nessun disegno salvato. Usa la tavola da disegno per crearne uno!
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginBottom: 28 }}>
              {disegni.map(d => (
                <div key={d.id} style={{
                  background: 'white', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)', overflow: 'hidden'
                }}>
                  {d.canvas_data?.imageData && (
                    <img src={d.canvas_data.imageData} alt={d.title}
                      style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
                  )}
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 6 }}>{d.title}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => toggleVisibilitaDisegno(d)}
                        title={d.is_visible_to_players ? 'Rendi invisibile ai giocatori' : 'Rendi visibile ai giocatori'}
                        style={{
                          flex: 1, padding: '4px 8px', fontSize: 11, borderRadius: 4, cursor: 'pointer',
                          border: `1px solid ${d.is_visible_to_players ? 'var(--color-success)' : 'var(--color-border)'}`,
                          background: d.is_visible_to_players ? '#E1F5EE' : 'white',
                          color: d.is_visible_to_players ? 'var(--color-success)' : 'var(--color-text-muted)',
                        }}
                      >
                        {d.is_visible_to_players ? '👁 Visibile ai giocatori' : '🙈 Nascosto'}
                      </button>
                      <button onClick={() => eliminaDisegno(d.id)} title="Elimina disegno"
                        style={{ padding: '4px 8px', fontSize: 11, borderRadius: 4, border: '1px solid var(--color-danger)', background: 'white', color: 'var(--color-danger)', cursor: 'pointer' }}>
                        <i className="ti ti-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Immagini */}
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 16, color: 'var(--color-primary-dark)', marginBottom: 12 }}>
            Immagini condivise
          </h3>
          {immagini.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>
              Nessuna immagine salvata. Cerca immagini dal web e condividile con i giocatori!
            </p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
              {immagini.map(img => (
                <div key={img.id} style={{
                  background: 'white', border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)', overflow: 'hidden'
                }}>
                  <img src={img.image_url} alt={img.title}
                    style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none' }} />
                  <div style={{ padding: '8px 10px' }}>
                    <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 4 }}>{img.title}</div>
                    {img.description && (
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                        {img.description}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => toggleVisibilitaImmagine(img)}
                        title={img.is_visible_to_players ? 'Rendi invisibile ai giocatori' : 'Rendi visibile ai giocatori'}
                        style={{
                          flex: 1, padding: '4px 8px', fontSize: 11, borderRadius: 4, cursor: 'pointer',
                          border: `1px solid ${img.is_visible_to_players ? 'var(--color-success)' : 'var(--color-border)'}`,
                          background: img.is_visible_to_players ? '#E1F5EE' : 'white',
                          color: img.is_visible_to_players ? 'var(--color-success)' : 'var(--color-text-muted)',
                        }}
                      >
                        {img.is_visible_to_players ? '👁 Visibile ai giocatori' : '🙈 Nascosta'}
                      </button>
                      <button onClick={() => eliminaImmagine(img.id)} title="Elimina immagine"
                        style={{ padding: '4px 8px', fontSize: 11, borderRadius: 4, border: '1px solid var(--color-danger)', background: 'white', color: 'var(--color-danger)', cursor: 'pointer' }}>
                        <i className="ti ti-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
