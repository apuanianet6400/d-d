// === Opzioni D&D 5e - Edizione Italiana ===

export const RAZZE = [
  'Umano', 'Elfo del Bosco', 'Alto Elfo', 'Elfo Drow',
  'Nano delle Colline', 'Nano delle Montagne',
  'Halfling Piedelesto', 'Halfling Panciarobusta',
  'Gnomo delle Foreste', 'Gnomo delle Rocce',
  'Mezzelfo', 'Mezzorco', 'Tiefling', 'Dragonide',
  'Aarakocra', 'Genasi del Fuoco', 'Genasi dell\'Acqua', 'Genasi della Terra', 'Genasi dell\'Aria',
  'Goliath', 'Aasimar', 'Firbolg', 'Kenku', 'Lucertoliano',
  'Tabaxi', 'Tritone', 'Bugbear', 'Goblin', 'Hobgoblin',
  'Kobold', 'Orco', 'Yuan-ti Purezza di Sangue'
]

export const CLASSI = [
  'Barbaro', 'Bardo', 'Chierico', 'Druido', 'Guerriero',
  'Ladro', 'Mago', 'Monaco', 'Paladino', 'Ranger',
  'Stregone', 'Warlock', 'Artificiere'
]

export const SOTTOCLASSI = {
  'Barbaro': [
    'Percorso del Berserker',
    'Percorso del Guerriero Totem',
    'Percorso del Guardiano degli Antenati',
    'Percorso dell\'Araldo della Tempesta',
    'Percorso dello Zelota',
    'Percorso della Bestia',
    'Percorso della Magia Selvaggia',
  ],
  'Bardo': [
    'Collegio della Conoscenza',
    'Collegio del Valore',
    'Collegio del Glamour',
    'Collegio delle Spade',
    'Collegio dei Sussurri',
    'Collegio della Creazione',
    'Collegio dell\'Eloquenza',
  ],
  'Chierico': [
    'Dominio della Conoscenza',
    'Dominio della Vita',
    'Dominio della Luce',
    'Dominio della Natura',
    'Dominio della Tempesta',
    'Dominio dell\'Inganno',
    'Dominio della Guerra',
    'Dominio della Morte',
    'Dominio della Fucina',
    'Dominio della Tomba',
    'Dominio dell\'Ordine',
    'Dominio della Pace',
    'Dominio del Crepuscolo',
  ],
  'Druido': [
    'Circolo della Terra',
    'Circolo della Luna',
    'Circolo dei Sogni',
    'Circolo del Pastore',
    'Circolo delle Spore',
    'Circolo delle Stelle',
    'Circolo del Fuoco Selvatico',
  ],
  'Guerriero': [
    'Campione',
    'Maestro di Battaglia',
    'Cavaliere Occulto',
    'Arciere Arcano',
    'Cavaliere',
    'Cavaliere dell\'Eco',
    'Samurai',
    'Guerriero Psionico',
  ],
  'Ladro': [
    'Ladro',
    'Assassino',
    'Imbroglione Arcano',
    'Inquisitore',
    'Cervello',
    'Esploratore',
    'Spadaccino',
    'Fantasma',
    'Portatore d\'Anima',
  ],
  'Mago': [
    'Scuola di Abiurazione',
    'Scuola di Evocazione',
    'Scuola di Divinazione',
    'Scuola di Ammaliamento',
    'Scuola di Invocazione',
    'Scuola di Illusione',
    'Scuola di Necromanzia',
    'Scuola di Trasmutazione',
    'Danzatore di Lame',
    'Ordine degli Scribi',
    'Magia Bellica',
    'Cronurgia',
    'Graviturgia',
  ],
  'Monaco': [
    'Via della Mano Aperta',
    'Via dell\'Ombra',
    'Via dei Quattro Elementi',
    'Via del Kensei',
    'Via del Maestro Ubriaco',
    'Via dell\'Anima Solare',
    'Via della Misericordia',
    'Via dell\'Io Astrale',
  ],
  'Paladino': [
    'Giuramento di Devozione',
    'Giuramento degli Antichi',
    'Giuramento di Vendetta',
    'Giuramento di Conquista',
    'Giuramento di Redenzione',
    'Giuramento di Gloria',
    'Giuramento dei Vigilanti',
  ],
  'Ranger': [
    'Cacciatore',
    'Padrone delle Bestie',
    'Cacciatore dell\'Ombra Cupa',
    'Viaggiatore dell\'Orizzonte',
    'Cacciatore di Mostri',
    'Vagabondo dei Folletti',
    'Comandante di Sciami',
  ],
  'Stregone': [
    'Stirpe Draconika',
    'Magia Selvaggia',
    'Tempesta',
    'Magia delle Ombre',
    'Anima Divina',
    'Mente Aberrante',
    'Anima dell\'Ingranaggio',
  ],
  'Warlock': [
    'Il Gran Folletto',
    'Il Demonio',
    'Il Grande Antico',
    'La Lama Esacta',
    'L\'Immortale',
    'Il Celestiale',
    'L\'Insondabile',
    'Il Genio',
  ],
  'Artificiere': [
    'Alchimista',
    'Artigliere',
    'Fabbro da Battaglia',
    'Corazziere',
  ],
}

export const BACKGROUND = [
  'Accolito',
  'Artigiano di Gilda',
  'Burocrate',
  'Carovaniere',
  'Criminale',
  'Eremita',
  'Erede',
  'Intrattenitore',
  'Marinaio',
  'Nobile',
  'Orfano di Città',
  'Profugo',
  'Sagace',
  'Senza Dimora',
  'Soldato',
  'Sopravvissuto',
  'Spia',
]

export const ALLINEAMENTI = [
  'Legale Buono',
  'Neutrale Buono',
  'Caotico Buono',
  'Legale Neutrale',
  'Neutrale',
  'Caotico Neutrale',
  'Legale Malvagio',
  'Neutrale Malvagio',
  'Caotico Malvagio',
]

export const DADI_VITA = ['d4', 'd6', 'd8', 'd10', 'd12']

export const CARATTERISTICHE = [
  'Forza', 'Destrezza', 'Costituzione', 'Intelligenza', 'Saggezza', 'Carisma'
]

export const ABILITA = [
  { key: 'skill_acrobatics',     nome: 'Acrobazia',          caratteristica: 'Destrezza' },
  { key: 'skill_animal_handling',nome: 'Addestrare Animali', caratteristica: 'Saggezza' },
  { key: 'skill_arcana',         nome: 'Arcano',             caratteristica: 'Intelligenza' },
  { key: 'skill_athletics',      nome: 'Atletica',           caratteristica: 'Forza' },
  { key: 'skill_deception',      nome: 'Ingannare',          caratteristica: 'Carisma' },
  { key: 'skill_history',        nome: 'Storia',             caratteristica: 'Intelligenza' },
  { key: 'skill_insight',        nome: 'Intuizione',         caratteristica: 'Saggezza' },
  { key: 'skill_intimidation',   nome: 'Intimidire',         caratteristica: 'Carisma' },
  { key: 'skill_investigation',  nome: 'Investigare',        caratteristica: 'Intelligenza' },
  { key: 'skill_medicine',       nome: 'Medicina',           caratteristica: 'Saggezza' },
  { key: 'skill_nature',         nome: 'Natura',             caratteristica: 'Intelligenza' },
  { key: 'skill_perception',     nome: 'Percezione',         caratteristica: 'Saggezza' },
  { key: 'skill_performance',    nome: 'Rappresentazione',   caratteristica: 'Carisma' },
  { key: 'skill_persuasion',     nome: 'Persuadere',         caratteristica: 'Carisma' },
  { key: 'skill_religion',       nome: 'Religione',          caratteristica: 'Intelligenza' },
  { key: 'skill_sleight_of_hand',nome: 'Rapidità di Mano',   caratteristica: 'Destrezza' },
  { key: 'skill_stealth',        nome: 'Furtività',          caratteristica: 'Destrezza' },
  { key: 'skill_survival',       nome: 'Sopravvivenza',      caratteristica: 'Saggezza' },
]

// Mappa nome caratteristica → chiave nel database
export const MAPPA_CARATTERISTICA = {
  'Forza':         'strength',
  'Destrezza':     'dexterity',
  'Costituzione':  'constitution',
  'Intelligenza':  'intelligence',
  'Saggezza':      'wisdom',
  'Carisma':       'charisma',
}

// Calcola il modificatore di caratteristica
export function calcolaModificatore(punteggio) {
  const mod = Math.floor((punteggio - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

export function calcolaModificatoreNumerico(punteggio) {
  return Math.floor((punteggio - 10) / 2)
}

// Traduce i messaggi di errore di Supabase/Auth in italiano
export function traduciErrore(msg) {
  if (!msg) return 'Errore sconosciuto.'
  const m = msg.toLowerCase()
  if (m.includes('invalid login credentials') || m.includes('invalid credentials'))
    return 'Credenziali non valide. Controlla email e password.'
  if (m.includes('email not confirmed'))
    return 'Email non ancora confermata. Controlla la tua casella di posta.'
  if (m.includes('user already registered') || m.includes('already been registered'))
    return 'Questa email è già registrata. Prova ad accedere.'
  if (m.includes('password should be at least'))
    return 'La password deve essere di almeno 6 caratteri.'
  if (m.includes('unable to validate email'))
    return 'Indirizzo email non valido.'
  if (m.includes('network') || m.includes('fetch'))
    return 'Errore di rete. Controlla la connessione e riprova.'
  if (m.includes('too many requests'))
    return 'Troppi tentativi. Attendi qualche minuto prima di riprovare.'
  if (m.includes('jwt expired') || m.includes('session'))
    return 'Sessione scaduta. Effettua nuovamente l\'accesso.'
  if (m.includes('duplicate key') || m.includes('unique'))
    return 'Nome utente già in uso. Scegline un altro.'
  return 'Si è verificato un errore. Riprova più tardi.'
}

export const SCHEDA_DEFAULT = {
  name: '',
  race: '',
  class: '',
  subclass: '',
  background: '',
  alignment: '',
  level: 1,
  experience_points: 0,
  strength: 10, dexterity: 10, constitution: 10,
  intelligence: 10, wisdom: 10, charisma: 10,
  max_hp: 10, current_hp: 10, temp_hp: 0,
  armor_class: 10, initiative: 0, speed: 30,
  save_strength: false, save_dexterity: false, save_constitution: false,
  save_intelligence: false, save_wisdom: false, save_charisma: false,
  skill_acrobatics: false, skill_animal_handling: false, skill_arcana: false,
  skill_athletics: false, skill_deception: false, skill_history: false,
  skill_insight: false, skill_intimidation: false, skill_investigation: false,
  skill_medicine: false, skill_nature: false, skill_perception: false,
  skill_performance: false, skill_persuasion: false, skill_religion: false,
  skill_sleight_of_hand: false, skill_stealth: false, skill_survival: false,
  proficiency_bonus: 2, inspiration: false,
  hit_dice: '1d8', hit_dice_used: 0,
  attacks: [],
  equipment: '',
  cp: 0, sp: 0, ep: 0, gp: 0, pp: 0,
  personality_traits: '', ideals: '', bonds: '', flaws: '',
  features_traits: '',
  spellcasting_class: '', spellcasting_ability: '',
  spell_save_dc: 8, spell_attack_bonus: 0,
  spells: {},
  age: '', height: '', weight: '', eyes: '', skin: '', hair: '',
  backstory: '', allies_organizations: '', additional_features: '', treasure: '',
  notes: '',
}
