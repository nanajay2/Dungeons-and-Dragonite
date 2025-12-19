
/* 
  --- SQL UPDATE INSTRUCTIONS (TABLE STRUCTURE) ---
  
  -- 1. Aggiorna tabella SESSION (Aggiunta image_url per copertine personalizzate)
  ALTER TABLE session 
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS episode_number int2,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS date date;

  -- 2. Aggiorna tabella CHARACTER
  ALTER TABLE character 
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS skin text,
  ADD COLUMN IF NOT EXISTS hair text,
  ADD COLUMN IF NOT EXISTS eyes text,
  ADD COLUMN IF NOT EXISTS distinguishing_marks text,
  ADD COLUMN IF NOT EXISTS str int2,
  ADD COLUMN IF NOT EXISTS dex int2,
  ADD COLUMN IF NOT EXISTS con int2,
  ADD COLUMN IF NOT EXISTS int int2,
  ADD COLUMN IF NOT EXISTS wis int2,
  ADD COLUMN IF NOT EXISTS cha int2;

  -- 3. Aggiorna tabella PLAYER
  ALTER TABLE player 
  ADD COLUMN IF NOT EXISTS onboarded boolean DEFAULT false;

  -- 4. PERMESSI RLS (Row Level Security)
  ALTER TABLE player ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Enable insert for authenticated users" ON player;
  CREATE POLICY "Enable insert for authenticated users" ON player FOR INSERT TO authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "Enable select for authenticated users" ON player;
  CREATE POLICY "Enable select for authenticated users" ON player FOR SELECT TO authenticated USING (true);
  DROP POLICY IF EXISTS "Enable update for users" ON player;
  CREATE POLICY "Enable update for users" ON player FOR UPDATE TO authenticated USING (true);

  --- SQL UPDATE INSTRUCTIONS (STORAGE) ---
  -- Assicurati che il bucket esista per caricare le immagini
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('campaign-images', 'campaign-images', true)
  ON CONFLICT (id) DO NOTHING;

  -- 5. Tabella MAPS
  CREATE TABLE IF NOT EXISTS maps (
    id bigint primary key generated always as identity,
    created_at timestamptz default now(),
    title text not null,
    description text,
    image_url text not null,
    is_public boolean default false
  );
  ALTER TABLE maps ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "Enable select for all" ON maps;
  CREATE POLICY "Enable select for all" ON maps FOR SELECT USING (true);
  DROP POLICY IF EXISTS "Enable all for authenticated" ON maps;
  CREATE POLICY "Enable all for authenticated" ON maps FOR ALL TO authenticated USING (true);
*/

export interface Session {
  id: string | number;
  title: string;
  date: string;
  description: string;
  imageUrl?: string;
  episodeNumber: number;
  created_at?: string;
}

export interface CalendarEvent {
    id: number;
    date: string;
    title: string;
    time: string;
    location: string;
    type: 'session' | 'holiday';
}

export interface PlayerDB {
  id: number;
  created_at: string;
  name: string;
  mail: string;
  is_player: boolean;
  onboarded?: boolean;
}

export interface CharacterDB {
  id: number;
  created_at: string;
  player_id: number;
  name: string;
  race: string;
  class: string;
  image_url?: string;
  player_name?: string;
  player?: PlayerDB;
  description?: string;
  gender?: string;
  skin?: string;
  hair?: string;
  eyes?: string;
  distinguishing_marks?: string;
  str?: number;
  dex?: number;
  con?: number;
  int?: number;
  wis?: number;
  cha?: number;
}

// Added MapItem interface required by MapsManager
export interface MapItem {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  image_url: string;
  is_public: boolean;
}
