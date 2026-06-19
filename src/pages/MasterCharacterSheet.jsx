import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import CharacterSheet from './CharacterSheet'

export default function MasterCharacterSheet() {
  const { playerId } = useParams()
  const [datiScheda, setDatiScheda] = useState(null)
  const [profiloGiocatore, setProfiloGiocatore] = useState(null)
  const [caricamento, setCaricamento] = useState(true)
  const [solaLettura, setSolaLettura] = useState(true)
  const [messaggio, setMessaggio] = useState('')

  useEffect(() => {
    caricaDati()
  }, [playerId])

  async function caricaDati() {
    setCaricamento(true)
    const [schedaRes, profiloRes] = await Promise.all([
      supabase.from('character_sheets').select('*').eq('player_id', playerId).single(),
      supabase.from('profiles').select('*').eq('id', playerId).single(),
    ])
    setDatiScheda(schedaRes.data)
    setProfiloGiocatore(profiloRes.data)
    setCaricamento(false)
  }

  function handleModifica() {
    if (solaLettura) {
      setSolaLettura(false)
      setMessaggio('Modalità modifica attiva. Ricordati di salvare le modifiche.')
    } else {
      setSolaLettura(true)
      setMessaggio('')
    }
  }

  if (caricamento) return (
    <div className="loading">
      <div className="spinner" />
      <p>Caricamento scheda in corso...</p>
    </div>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <Link to="/master">
          <button className="btn-secondary">← Torna al pannello master</button>
        </Link>
        <div>
          <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 20, color: 'var(--color-primary-dark)' }}>
            Scheda di {profiloGiocatore?.username || 'Giocatore'}
          </h1>
          {messaggio && (
            <p style={{ fontSize: 12, color: 'var(--color-accent)', marginTop: 2 }}>⚠️ {messaggio}</p>
          )}
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button
            className={solaLettura ? 'btn-secondary' : 'btn-danger'}
            onClick={handleModifica}
          >
            {solaLettura ? '✏️ Abilita modifica' : '🔒 Torna a sola lettura'}
          </button>
        </div>
      </div>

      {!datiScheda ? (
        <div style={{
          textAlign: 'center', padding: '3rem', background: 'white',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)'
        }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>
            <strong>{profiloGiocatore?.username || 'Questo giocatore'}</strong> non ha ancora creato il proprio personaggio.<br />
            Attendi che completi la registrazione e la compilazione della scheda.
          </p>
        </div>
      ) : (
        <CharacterSheet
          sheetData={datiScheda}
          playerId={playerId}
          isReadOnly={solaLettura}
          onSaved={() => {
            caricaDati()
            setMessaggio('Scheda salvata con successo.')
            setTimeout(() => setMessaggio(''), 3000)
          }}
        />
      )}
    </div>
  )
}
