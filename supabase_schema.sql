-- ============================================================
-- D&D PORTAL - Schema SQL per Supabase
-- Esegui questo nella sezione SQL Editor di Supabase
-- ============================================================

-- Tabella profili utente (estende auth.users di Supabase)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('master', 'giocatore')) NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella schede personaggio
CREATE TABLE public.character_sheets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  
  -- Dati base personaggio
  name TEXT NOT NULL DEFAULT '',
  race TEXT DEFAULT '',
  class TEXT DEFAULT '',
  subclass TEXT DEFAULT '',
  background TEXT DEFAULT '',
  alignment TEXT DEFAULT '',
  level INTEGER DEFAULT 1,
  experience_points INTEGER DEFAULT 0,
  
  -- Statistiche base (punteggi)
  strength INTEGER DEFAULT 10,
  dexterity INTEGER DEFAULT 10,
  constitution INTEGER DEFAULT 10,
  intelligence INTEGER DEFAULT 10,
  wisdom INTEGER DEFAULT 10,
  charisma INTEGER DEFAULT 10,
  
  -- Statistiche di gioco
  max_hp INTEGER DEFAULT 10,
  current_hp INTEGER DEFAULT 10,
  temp_hp INTEGER DEFAULT 0,
  armor_class INTEGER DEFAULT 10,
  initiative INTEGER DEFAULT 0,
  speed INTEGER DEFAULT 30,
  
  -- Tiri salvezza - competenze (booleani)
  save_strength BOOLEAN DEFAULT FALSE,
  save_dexterity BOOLEAN DEFAULT FALSE,
  save_constitution BOOLEAN DEFAULT FALSE,
  save_intelligence BOOLEAN DEFAULT FALSE,
  save_wisdom BOOLEAN DEFAULT FALSE,
  save_charisma BOOLEAN DEFAULT FALSE,
  
  -- Abilità - competenze (booleani)
  skill_acrobatics BOOLEAN DEFAULT FALSE,
  skill_animal_handling BOOLEAN DEFAULT FALSE,
  skill_arcana BOOLEAN DEFAULT FALSE,
  skill_athletics BOOLEAN DEFAULT FALSE,
  skill_deception BOOLEAN DEFAULT FALSE,
  skill_history BOOLEAN DEFAULT FALSE,
  skill_insight BOOLEAN DEFAULT FALSE,
  skill_intimidation BOOLEAN DEFAULT FALSE,
  skill_investigation BOOLEAN DEFAULT FALSE,
  skill_medicine BOOLEAN DEFAULT FALSE,
  skill_nature BOOLEAN DEFAULT FALSE,
  skill_perception BOOLEAN DEFAULT FALSE,
  skill_performance BOOLEAN DEFAULT FALSE,
  skill_persuasion BOOLEAN DEFAULT FALSE,
  skill_religion BOOLEAN DEFAULT FALSE,
  skill_sleight_of_hand BOOLEAN DEFAULT FALSE,
  skill_stealth BOOLEAN DEFAULT FALSE,
  skill_survival BOOLEAN DEFAULT FALSE,
  
  -- Bonus competenza
  proficiency_bonus INTEGER DEFAULT 2,
  
  -- Ispirazione
  inspiration BOOLEAN DEFAULT FALSE,
  
  -- Dadi vita
  hit_dice TEXT DEFAULT '1d8',
  hit_dice_used INTEGER DEFAULT 0,
  
  -- Attacchi e incantesimi (JSON per flessibilità)
  attacks JSONB DEFAULT '[]'::jsonb,
  
  -- Equipaggiamento e denaro
  equipment TEXT DEFAULT '',
  cp INTEGER DEFAULT 0,
  sp INTEGER DEFAULT 0,
  ep INTEGER DEFAULT 0,
  gp INTEGER DEFAULT 0,
  pp INTEGER DEFAULT 0,
  
  -- Tratti, ideali, legami, difetti
  personality_traits TEXT DEFAULT '',
  ideals TEXT DEFAULT '',
  bonds TEXT DEFAULT '',
  flaws TEXT DEFAULT '',
  
  -- Caratteristiche e capacità
  features_traits TEXT DEFAULT '',
  
  -- Incantesimi
  spellcasting_class TEXT DEFAULT '',
  spellcasting_ability TEXT DEFAULT '',
  spell_save_dc INTEGER DEFAULT 8,
  spell_attack_bonus INTEGER DEFAULT 0,
  spells JSONB DEFAULT '{}'::jsonb,
  
  -- Dati fisici e storia
  age TEXT DEFAULT '',
  height TEXT DEFAULT '',
  weight TEXT DEFAULT '',
  eyes TEXT DEFAULT '',
  skin TEXT DEFAULT '',
  hair TEXT DEFAULT '',
  backstory TEXT DEFAULT '',
  allies_organizations TEXT DEFAULT '',
  additional_features TEXT DEFAULT '',
  treasure TEXT DEFAULT '',
  
  -- Note extra
  notes TEXT DEFAULT '',
  
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella canvas/disegni del master
CREATE TABLE public.master_drawings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  master_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT DEFAULT 'Disegno senza titolo',
  canvas_data JSONB,
  thumbnail_url TEXT,
  is_visible_to_players BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabella immagini condivise dal master (da web)
CREATE TABLE public.shared_images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  master_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  description TEXT DEFAULT '',
  is_visible_to_players BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) - Sicurezza per ogni tabella
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.character_sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_drawings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_images ENABLE ROW LEVEL SECURITY;

-- Politiche per profiles
CREATE POLICY "Chiunque può vedere i profili" ON public.profiles
  FOR SELECT USING (TRUE);

CREATE POLICY "Gli utenti gestiscono il proprio profilo" ON public.profiles
  FOR ALL USING (auth.uid() = id);

-- Politiche per character_sheets
CREATE POLICY "I giocatori vedono la propria scheda" ON public.character_sheets
  FOR SELECT USING (
    auth.uid() = player_id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'master')
  );

CREATE POLICY "I giocatori creano la propria scheda" ON public.character_sheets
  FOR INSERT WITH CHECK (auth.uid() = player_id);

CREATE POLICY "Giocatori e master modificano le schede" ON public.character_sheets
  FOR UPDATE USING (
    auth.uid() = player_id OR 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'master')
  );

CREATE POLICY "I giocatori eliminano la propria scheda" ON public.character_sheets
  FOR DELETE USING (auth.uid() = player_id);

-- Politiche per master_drawings
CREATE POLICY "Il master gestisce i propri disegni" ON public.master_drawings
  FOR ALL USING (auth.uid() = master_id);

CREATE POLICY "I giocatori vedono i disegni condivisi" ON public.master_drawings
  FOR SELECT USING (
    is_visible_to_players = TRUE OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'master')
  );

-- Politiche per shared_images
CREATE POLICY "Il master gestisce le proprie immagini" ON public.shared_images
  FOR ALL USING (auth.uid() = master_id);

CREATE POLICY "I giocatori vedono le immagini condivise" ON public.shared_images
  FOR SELECT USING (
    is_visible_to_players = TRUE OR
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'master')
  );

-- ============================================================
-- TRIGGER per aggiornare updated_at automaticamente
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_character_sheet_updated
  BEFORE UPDATE ON public.character_sheets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER on_drawing_updated
  BEFORE UPDATE ON public.master_drawings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- TRIGGER per creare il profilo dopo la registrazione
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'giocatore')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
