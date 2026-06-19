# 🏰 Portale D&D — Guida all'installazione e al deploy

Portale web completo per Dungeons & Dragons 5ª edizione, interamente in lingua italiana. Accessibile da remoto, con autenticazione, schede personaggio digitali, pannello master, tavola da disegno e ricerca immagini.

---

## 🗂️ Struttura del progetto

```
dnd-portal/
├── src/
│   ├── lib/
│   │   ├── supabase.js           # Client Supabase
│   │   └── dndConstants.js       # Razze, classi, abilità D&D 5e (italiano)
│   ├── components/
│   │   └── Topbar.jsx            # Barra di navigazione
│   ├── pages/
│   │   ├── LoginPage.jsx         # Pagina di accesso
│   │   ├── RegisterPage.jsx      # Registrazione con scelta ruolo
│   │   ├── CharacterSheet.jsx    # Scheda personaggio completa
│   │   ├── PlayerDashboard.jsx   # Area giocatore
│   │   ├── MasterDashboard.jsx   # Pannello master
│   │   └── MasterCharacterSheet.jsx  # Vista master delle schede
│   ├── App.jsx                   # Router principale + contesto autenticazione
│   ├── main.jsx                  # Punto di ingresso React
│   └── index.css                 # Stili globali con tema D&D
├── supabase_schema.sql           # Schema database completo
├── .env.example                  # Modello variabili d'ambiente
├── package.json
└── vite.config.js
```

---

## 🚀 Avvio in 3 passi

### Passo 1 — Supabase (database e autenticazione)

1. Vai su **https://supabase.com** e crea un account gratuito
2. Crea un nuovo progetto (scegli un server europeo per privacy GDPR)
3. Vai su **SQL Editor** e incolla il contenuto completo di `supabase_schema.sql`
4. Clicca **Run** per eseguire lo schema
5. Vai su **Settings → API** e copia:
   - `Project URL` → valore per `VITE_SUPABASE_URL`
   - Chiave `anon public` → valore per `VITE_SUPABASE_ANON_KEY`
6. Vai su **Authentication → Settings**:
   - Abilita **Email auth** (di solito già attivo)
   - Per uso personale: disabilita la conferma email (**Confirm email → OFF**)

### Passo 2 — Configurazione locale

```bash
# Entra nella cartella del progetto
cd dnd-portal

# Crea il file delle variabili d'ambiente
cp .env.example .env.local

# Apri .env.local con un editor e inserisci i tuoi valori Supabase:
# VITE_SUPABASE_URL=https://xxxx.supabase.co
# VITE_SUPABASE_ANON_KEY=eyJ...

# Installa le dipendenze
npm install

# Avvia il server di sviluppo locale (porta 5173)
npm run dev
```

### Passo 3 — Deploy su Vercel (gratuito, accessibile da remoto)

1. Carica il progetto su **GitHub** (repository pubblico o privato)
2. Vai su **https://vercel.com** e accedi con GitHub
3. Clicca **Add New Project** e importa il repository `dnd-portal`
4. Nella sezione **Environment Variables** aggiungi:
   - `VITE_SUPABASE_URL` = il tuo URL Supabase
   - `VITE_SUPABASE_ANON_KEY` = la tua chiave Supabase
5. Clicca **Deploy** — il portale sarà online in circa 2 minuti
6. Vercel assegna un URL tipo `https://portale-dnd-xxx.vercel.app`
7. Puoi aggiungere un dominio personalizzato gratuitamente

---

## 💰 Costi stimati

| Servizio | Piano | Costo mensile |
|----------|-------|---------------|
| Supabase | Gratuito (500 MB DB, 1 GB storage) | **€ 0** |
| Vercel | Gratuito (hosting illimitato) | **€ 0** |
| Dominio .it o .com | Annuale | ~ € 1/mese |
| **Totale** | | **€ 0–1/mese** |

> Per uso personale con 5–10 giocatori il piano gratuito è abbondantemente sufficiente.
> Supabase Pro (~ € 25/mese) va considerato solo con molti utenti o oltre 8 GB di dati.

---

## 🎮 Funzionalità

### Per i giocatori
- ✅ Registrazione con scelta del ruolo (Giocatore o Dungeon Master)
- ✅ Scheda personaggio D&D 5ª edizione completa in italiano:
  - Menu a tendina: Razza (32 opzioni), Classe (13), Sottoclasse (tutte tradotte), Background, Allineamento
  - Statistiche (Forza, Destrezza, ecc.) con modificatori calcolati automaticamente
  - Tiri salvezza e abilità con competenze (caselle di spunta) e bonus calcolati
  - Punti Ferita (massimi/attuali/temporanei), Classe Armatura, Iniziativa, Velocità
  - Dadi vita, Ispirazione, Bonus competenza
  - Monete (MR/MA/ME/MO/MP), Elenco equipaggiamento
  - Tratti della personalità, Ideali, Legami, Difetti
  - Dati fisici (età, altezza, occhi, capelli, ecc.)
  - Retroscena, Alleati, Tesori, Note libere
- ✅ Pulsante di salvataggio fisso (sempre visibile durante la compilazione)
- ✅ Area riassuntiva con stato del personaggio
- ✅ Visualizzazione di immagini e disegni condivisi dal Master

### Per il Dungeon Master
- ✅ Vista di tutti i giocatori registrati con scheda riassuntiva (PF in rosso se critici)
- ✅ Accesso e modifica di qualsiasi scheda personaggio
- ✅ Tavola da disegno con:
  - Penna e gomma
  - 8 colori predefiniti + selettore colore personalizzato
  - Spessore del tratto regolabile
  - Salvataggio con titolo
  - Controllo visibilità ai giocatori (on/off)
- ✅ Ricerca immagini dal web (Unsplash) con anteprima
- ✅ Condivisione immagini ai giocatori con titolo e nota narrativa
- ✅ Raccolta completa di disegni e immagini con gestione visibilità ed eliminazione

---

## 🔒 Sicurezza

Il progetto usa la **Row Level Security (RLS)** di Supabase:
- Ogni giocatore può vedere e modificare solo la propria scheda
- Il Master può vedere e modificare tutte le schede
- L'accesso al pannello master è protetto per ruolo
- Ogni utente gestisce soltanto i propri dati

---

## 🛠️ Personalizzazione

### Aggiungere razze o classi
Modifica le liste `RAZZE`, `CLASSI`, `SOTTOCLASSI` in `src/lib/dndConstants.js`.

### Cambiare i colori del tema
Modifica le variabili CSS nella sezione `:root` di `src/index.css`.

### Modificare i messaggi di errore
La funzione `traduciErrore()` in `src/lib/dndConstants.js` traduce tutti i messaggi di sistema.

---

## 📞 Risorse utili

- Documentazione Supabase: https://supabase.com/docs
- Documentazione Vercel: https://vercel.com/docs
- Regolamento D&D 5e (ITA): https://www.dndwizards.com/it
