import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../App'
import {
  RAZZE, CLASSI, SOTTOCLASSI, BACKGROUND, ALLINEAMENTI, DADI_VITA,
  ABILITA, MAPPA_CARATTERISTICA, calcolaModificatore, calcolaModificatoreNumerico, SCHEDA_DEFAULT
} from '../lib/dndConstants'

function Campo({ etichetta, children }) {
  return (
    <div className="sheet-field">
      <label>{etichetta}</label>
      {children}
    </div>
  )
}

function RiquadroCaratteristica({ etichetta, chiave, scheda, onChange }) {
  const valore = scheda[chiave] || 10
  const mod = calcolaModificatore(valore)
  return (
    <div className="stat-box">
      <div className="stat-label">{etichetta}</div>
      <input
        type="number"
        value={valore}
        min={1} max={30}
        onChange={e => onChange(chiave, parseInt(e.target.value) || 10)}
        title={`Punteggio di ${etichetta}`}
      />
      <div className="modifier">{mod}</div>
    </div>
  )
}

export default function CharacterSheet({ sheetData, playerId, isReadOnly, onSaved }) {
  const { user } = useAuth()
  const [scheda, setScheda] = useState(SCHEDA_DEFAULT)
  const [salvataggio, setSalvataggio] = useState(false)
  const [salvato, setSalvato] = useState(false)
  const [caricamento, setCaricamento] = useState(true)
  const [schedaId, setSchedaId] = useState(null)
  const [errore, setErrore] = useState('')

  const targetPlayerId = playerId || user?.id

  useEffect(() => {
    if (sheetData) {
      setScheda({ ...SCHEDA_DEFAULT, ...sheetData })
      setSchedaId(sheetData.id)
      setCaricamento(false)
      return
    }
    caricaScheda()
  }, [sheetData, targetPlayerId])

  async function caricaScheda() {
    setCaricamento(true)
    const { data } = await supabase
      .from('character_sheets')
      .select('*')
      .eq('player_id', targetPlayerId)
      .single()
    if (data) {
      setScheda({ ...SCHEDA_DEFAULT, ...data })
      setSchedaId(data.id)
    }
    setCaricamento(false)
  }

  function aggiorna(campo, valore) {
    if (isReadOnly) return
    setScheda(s => ({ ...s, [campo]: valore }))
    setSalvato(false)
  }

  async function salvaScheda() {
    setSalvataggio(true)
    setErrore('')
    const payload = { ...scheda, player_id: targetPlayerId }
    delete payload.id
    let error
    if (schedaId) {
      const res = await supabase.from('character_sheets').update(payload).eq('id', schedaId)
      error = res.error
    } else {
      const res = await supabase.from('character_sheets').insert(payload).select().single()
      error = res.error
      if (!error && res.data) setSchedaId(res.data.id)
    }
    setSalvataggio(false)
    if (error) {
      setErrore('Errore durante il salvataggio. Riprova.')
    } else {
      setSalvato(true)
      if (onSaved) onSaved()
      setTimeout(() => setSalvato(false), 3000)
    }
  }

  const bonusCompetenza = scheda.proficiency_bonus || 2

  function bonusAbilita(abilita) {
    const chiaveCaratt = MAPPA_CARATTERISTICA[abilita.caratteristica]
    const punteggio = scheda[chiaveCaratt] || 10
    const mod = calcolaModificatoreNumerico(punteggio)
    const competente = scheda[abilita.key]
    const totale = mod + (competente ? bonusCompetenza : 0)
    return totale >= 0 ? `+${totale}` : `${totale}`
  }

  function bonusTiroSalvezza(chiaveCaratt) {
    const punteggio = scheda[chiaveCaratt] || 10
    const mod = calcolaModificatoreNumerico(punteggio)
    const chiaveSalvezza = `save_${chiaveCaratt}`
    const competente = scheda[chiaveSalvezza]
    const totale = mod + (competente ? bonusCompetenza : 0)
    return totale >= 0 ? `+${totale}` : `${totale}`
  }

  if (caricamento) return (
    <div className="loading">
      <div className="spinner" />
      <p>Caricamento scheda personaggio...</p>
    </div>
  )

  return (
    <div className="sheet-container">
      <div className="sheet-header">
        <h2>📜 Scheda Personaggio — D&amp;D 5ª Edizione</h2>
        {!isReadOnly && (
          <div style={{ fontSize: 13, opacity: 0.8 }}>
            {salvato ? '✓ Salvato' : 'Modifiche non ancora salvate'}
          </div>
        )}
      </div>

      <div className="sheet-body">

        {errore && (
          <div className="alert alert-error" style={{ margin: '0 0 1rem' }}>{errore}</div>
        )}

        {/* ── Identità del personaggio ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Identità del Personaggio</div>
          <div className="sheet-grid sheet-grid-3" style={{ marginBottom: 8 }}>
            <Campo etichetta="Nome Personaggio">
              <input value={scheda.name} onChange={e => aggiorna('name', e.target.value)}
                placeholder="Inserisci il nome" readOnly={isReadOnly} />
            </Campo>
            <Campo etichetta="Razza">
              <select value={scheda.race} onChange={e => aggiorna('race', e.target.value)} disabled={isReadOnly}>
                <option value="">— Scegli la razza —</option>
                {RAZZE.map(r => <option key={r}>{r}</option>)}
              </select>
            </Campo>
            <Campo etichetta="Classe">
              <select value={scheda.class} onChange={e => { aggiorna('class', e.target.value); aggiorna('subclass', '') }} disabled={isReadOnly}>
                <option value="">— Scegli la classe —</option>
                {CLASSI.map(c => <option key={c}>{c}</option>)}
              </select>
            </Campo>
          </div>
          <div className="sheet-grid sheet-grid-4">
            <Campo etichetta="Sottoclasse">
              <select value={scheda.subclass} onChange={e => aggiorna('subclass', e.target.value)} disabled={isReadOnly || !scheda.class}>
                <option value="">— Scegli —</option>
                {(SOTTOCLASSI[scheda.class] || []).map(s => <option key={s}>{s}</option>)}
              </select>
            </Campo>
            <Campo etichetta="Background">
              <select value={scheda.background} onChange={e => aggiorna('background', e.target.value)} disabled={isReadOnly}>
                <option value="">— Scegli —</option>
                {BACKGROUND.map(b => <option key={b}>{b}</option>)}
              </select>
            </Campo>
            <Campo etichetta="Allineamento">
              <select value={scheda.alignment} onChange={e => aggiorna('alignment', e.target.value)} disabled={isReadOnly}>
                <option value="">— Scegli —</option>
                {ALLINEAMENTI.map(a => <option key={a}>{a}</option>)}
              </select>
            </Campo>
            <Campo etichetta="Livello">
              <input type="number" min={1} max={20} value={scheda.level}
                onChange={e => aggiorna('level', parseInt(e.target.value) || 1)} readOnly={isReadOnly} />
            </Campo>
          </div>
          <div className="sheet-grid sheet-grid-2" style={{ marginTop: 8 }}>
            <Campo etichetta="Punti Esperienza">
              <input type="number" min={0} value={scheda.experience_points}
                onChange={e => aggiorna('experience_points', parseInt(e.target.value) || 0)} readOnly={isReadOnly} />
            </Campo>
          </div>
        </div>

        {/* ── Punteggi di caratteristica ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Punteggi di Caratteristica</div>
          <div className="sheet-grid sheet-grid-3" style={{ gap: 10 }}>
            {[
              { etichetta: 'FORZA',        chiave: 'strength' },
              { etichetta: 'DESTREZZA',    chiave: 'dexterity' },
              { etichetta: 'COSTITUZIONE', chiave: 'constitution' },
              { etichetta: 'INTELLIGENZA', chiave: 'intelligence' },
              { etichetta: 'SAGGEZZA',     chiave: 'wisdom' },
              { etichetta: 'CARISMA',      chiave: 'charisma' },
            ].map(s => (
              <RiquadroCaratteristica
                key={s.chiave}
                etichetta={s.etichetta}
                chiave={s.chiave}
                scheda={scheda}
                onChange={aggiorna}
              />
            ))}
          </div>
        </div>

        {/* ── Statistiche di combattimento ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Statistiche di Combattimento</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 2fr', gap: 10 }}>
            <div className="hp-box">
              <div className="hp-label">Punti Ferita Massimi</div>
              <input type="number" value={scheda.max_hp}
                onChange={e => aggiorna('max_hp', parseInt(e.target.value) || 0)} readOnly={isReadOnly} />
            </div>
            <div className="hp-box">
              <div className="hp-label">Punti Ferita Attuali</div>
              <input type="number" value={scheda.current_hp}
                onChange={e => aggiorna('current_hp', parseInt(e.target.value) || 0)} readOnly={isReadOnly} />
            </div>
            <div className="hp-box" style={{ borderColor: '#378ADD', background: '#E6F1FB' }}>
              <div className="hp-label" style={{ color: '#185FA5' }}>PF Temporanei</div>
              <input type="number" value={scheda.temp_hp}
                onChange={e => aggiorna('temp_hp', parseInt(e.target.value) || 0)} readOnly={isReadOnly}
                style={{ color: '#185FA5' }} />
            </div>
            <div className="sheet-grid sheet-grid-3">
              <Campo etichetta="Classe Armatura">
                <input type="number" value={scheda.armor_class}
                  onChange={e => aggiorna('armor_class', parseInt(e.target.value) || 10)} readOnly={isReadOnly} />
              </Campo>
              <Campo etichetta="Iniziativa">
                <input type="number" value={scheda.initiative}
                  onChange={e => aggiorna('initiative', parseInt(e.target.value) || 0)} readOnly={isReadOnly} />
              </Campo>
              <Campo etichetta="Velocità (m)">
                <input type="number" value={scheda.speed}
                  onChange={e => aggiorna('speed', parseInt(e.target.value) || 30)} readOnly={isReadOnly} />
              </Campo>
            </div>
          </div>

          <div className="sheet-grid sheet-grid-4" style={{ marginTop: 10 }}>
            <Campo etichetta="Bonus Competenza">
              <input type="number" value={scheda.proficiency_bonus}
                onChange={e => aggiorna('proficiency_bonus', parseInt(e.target.value) || 2)} readOnly={isReadOnly} />
            </Campo>
            <Campo etichetta="Dado Vita">
              <select value={scheda.hit_dice} onChange={e => aggiorna('hit_dice', e.target.value)} disabled={isReadOnly}>
                {DADI_VITA.map(d => <option key={d}>{d}</option>)}
              </select>
            </Campo>
            <Campo etichetta="Dadi Vita Usati">
              <input type="number" value={scheda.hit_dice_used}
                onChange={e => aggiorna('hit_dice_used', parseInt(e.target.value) || 0)} readOnly={isReadOnly} />
            </Campo>
            <Campo etichetta="Ispirazione">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6 }}>
                <input type="checkbox" checked={scheda.inspiration}
                  onChange={e => aggiorna('inspiration', e.target.checked)}
                  disabled={isReadOnly} style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13 }}>{scheda.inspiration ? '✨ Attiva' : 'Non attiva'}</span>
              </div>
            </Campo>
          </div>
        </div>

        {/* ── Tiri Salvezza e Abilità ── */}
        <div className="sheet-section">
          <div className="sheet-grid sheet-grid-2">
            <div>
              <div className="sheet-section-title">Tiri Salvezza</div>
              {[
                { chiaveSalv: 'save_strength',     nome: 'Forza',         chiaveCaratt: 'strength' },
                { chiaveSalv: 'save_dexterity',    nome: 'Destrezza',     chiaveCaratt: 'dexterity' },
                { chiaveSalv: 'save_constitution', nome: 'Costituzione',  chiaveCaratt: 'constitution' },
                { chiaveSalv: 'save_intelligence', nome: 'Intelligenza',  chiaveCaratt: 'intelligence' },
                { chiaveSalv: 'save_wisdom',       nome: 'Saggezza',      chiaveCaratt: 'wisdom' },
                { chiaveSalv: 'save_charisma',     nome: 'Carisma',       chiaveCaratt: 'charisma' },
              ].map(s => (
                <div key={s.chiaveSalv} className="skill-row">
                  <input type="checkbox" checked={scheda[s.chiaveSalv]}
                    onChange={e => aggiorna(s.chiaveSalv, e.target.checked)} disabled={isReadOnly}
                    title="Competente in questo tiro salvezza" />
                  <span className="skill-name">{s.nome}</span>
                  <span className="skill-bonus">{bonusTiroSalvezza(s.chiaveCaratt)}</span>
                </div>
              ))}
            </div>
            <div>
              <div className="sheet-section-title">Abilità</div>
              {ABILITA.map(abilita => (
                <div key={abilita.key} className="skill-row">
                  <input type="checkbox" checked={scheda[abilita.key]}
                    onChange={e => aggiorna(abilita.key, e.target.checked)} disabled={isReadOnly}
                    title="Competente in questa abilità" />
                  <span className="skill-name">
                    {abilita.nome}{' '}
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
                      ({abilita.caratteristica.slice(0, 3)})
                    </span>
                  </span>
                  <span className="skill-bonus">{bonusAbilita(abilita)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Equipaggiamento e monete ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Equipaggiamento e Ricchezze</div>
          <div className="coins-row" style={{ marginBottom: 10 }}>
            {[
              { chiave: 'cp', etichetta: 'MR', titolo: 'Monete di Rame' },
              { chiave: 'sp', etichetta: 'MA', titolo: "Monete d'Argento" },
              { chiave: 'ep', etichetta: 'ME', titolo: "Monete d'Electrum" },
              { chiave: 'gp', etichetta: 'MO', titolo: "Monete d'Oro" },
              { chiave: 'pp', etichetta: 'MP', titolo: 'Monete di Platino' },
            ].map(c => (
              <div key={c.chiave} className="coin-box">
                <div className="coin-label" title={c.titolo}>{c.etichetta}</div>
                <input
                  className="form-control"
                  type="number" min={0}
                  value={scheda[c.chiave]}
                  onChange={e => aggiorna(c.chiave, parseInt(e.target.value) || 0)}
                  readOnly={isReadOnly}
                  style={{ textAlign: 'center' }}
                  title={c.titolo}
                />
              </div>
            ))}
          </div>
          <Campo etichetta="Elenco equipaggiamento">
            <textarea rows={5} value={scheda.equipment}
              onChange={e => aggiorna('equipment', e.target.value)}
              placeholder="Armi, armature, oggetti magici, zaini, provviste..."
              readOnly={isReadOnly} style={{ resize: 'vertical' }} />
          </Campo>
        </div>

        {/* ── Tratti e personalità ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Personalità e Tratti</div>
          <div className="sheet-grid sheet-grid-2">
            <Campo etichetta="Tratti della Personalità">
              <textarea rows={3} value={scheda.personality_traits}
                onChange={e => aggiorna('personality_traits', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="Come si comporta il tuo personaggio?" />
            </Campo>
            <Campo etichetta="Ideali">
              <textarea rows={3} value={scheda.ideals}
                onChange={e => aggiorna('ideals', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="In cosa crede profondamente?" />
            </Campo>
            <Campo etichetta="Legami">
              <textarea rows={3} value={scheda.bonds}
                onChange={e => aggiorna('bonds', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="Chi o cosa ha a cuore?" />
            </Campo>
            <Campo etichetta="Difetti">
              <textarea rows={3} value={scheda.flaws}
                onChange={e => aggiorna('flaws', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="Quali sono le sue debolezze?" />
            </Campo>
          </div>
        </div>

        {/* ── Capacità speciali ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Capacità e Tratti Speciali</div>
          <Campo etichetta="Caratteristiche di classe, tratti razziali e capacità speciali">
            <textarea rows={6} value={scheda.features_traits}
              onChange={e => aggiorna('features_traits', e.target.value)}
              readOnly={isReadOnly} style={{ resize: 'vertical' }}
              placeholder="Elenca tutte le capacità speciali, abilità di classe, tratti razziali, doni del background..." />
          </Campo>
        </div>

        {/* ── Aspetto fisico ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Aspetto Fisico</div>
          <div className="sheet-grid sheet-grid-3">
            {[
              { chiave: 'age',    etichetta: 'Età' },
              { chiave: 'height', etichetta: 'Altezza' },
              { chiave: 'weight', etichetta: 'Peso' },
              { chiave: 'eyes',   etichetta: 'Colore occhi' },
              { chiave: 'skin',   etichetta: 'Carnagione' },
              { chiave: 'hair',   etichetta: 'Capelli' },
            ].map(f => (
              <Campo key={f.chiave} etichetta={f.etichetta}>
                <input value={scheda[f.chiave]}
                  onChange={e => aggiorna(f.chiave, e.target.value)} readOnly={isReadOnly} />
              </Campo>
            ))}
          </div>
        </div>

        {/* ── Storia del personaggio ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Storia del Personaggio</div>
          <Campo etichetta="Retroscena e storia personale">
            <textarea rows={5} value={scheda.backstory}
              onChange={e => aggiorna('backstory', e.target.value)}
              readOnly={isReadOnly} style={{ resize: 'vertical' }}
              placeholder="Da dove viene il tuo personaggio? Cosa lo ha portato a intraprendere questa avventura?" />
          </Campo>
          <div className="sheet-grid sheet-grid-2" style={{ marginTop: 8 }}>
            <Campo etichetta="Alleati e Organizzazioni">
              <textarea rows={3} value={scheda.allies_organizations}
                onChange={e => aggiorna('allies_organizations', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="Gilde, fazioni, alleati importanti..." />
            </Campo>
            <Campo etichetta="Tesori e Oggetti Speciali">
              <textarea rows={3} value={scheda.treasure}
                onChange={e => aggiorna('treasure', e.target.value)}
                readOnly={isReadOnly} style={{ resize: 'vertical' }}
                placeholder="Oggetti di valore sentimentale o storico..." />
            </Campo>
          </div>
        </div>

        {/* ── Note libere ── */}
        <div className="sheet-section">
          <div className="sheet-section-title">Note Aggiuntive</div>
          <Campo etichetta="Note libere del giocatore">
            <textarea rows={4} value={scheda.notes}
              onChange={e => aggiorna('notes', e.target.value)}
              readOnly={isReadOnly} style={{ resize: 'vertical' }}
              placeholder="Qualsiasi annotazione utile: condizioni attive, obiettivi di sessione, promemoria..." />
          </Campo>
        </div>

        <div style={{ height: 70 }} />
      </div>

      {!isReadOnly && (
        <button className="save-btn" onClick={salvaScheda} disabled={salvataggio}>
          <i className="ti ti-device-floppy" />
          {salvataggio ? 'Salvataggio in corso...' : salvato ? '✓ Scheda salvata!' : 'Salva scheda'}
        </button>
      )}
    </div>
  )
}
