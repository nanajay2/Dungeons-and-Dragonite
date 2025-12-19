import { createClient } from '@supabase/supabase-js';

// Funzione helper per recuperare variabili d'ambiente in vari contesti
const getEnv = (key: string) => {
  // 1. Prova process.env (Node / Webpack / CRA / Next.js)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // ignore
  }

  // 2. Prova import.meta.env (Vite)
  try {
    // @ts-ignore - Ignora errore TS se import.meta non è definito nel target
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      // @ts-ignore
      return import.meta.env[key];
    }
  } catch (e) {
    // ignore
  }
  
  return '';
}

// 1. URL del progetto
export const supabaseUrl = 
  getEnv('SUPABASE_URL') || 
  getEnv('NEXT_PUBLIC_SUPABASE_URL') || 
  getEnv('VITE_SUPABASE_URL') || 
  'https://lvjmmhvlmrexdfgxxccy.supabase.co';

// 2. Chiave Anonima
// Cerca la chiave 'ANON_KEY' come richiesto, ma supporta anche le convenzioni standard
// Se non trovata nelle env var, usa quella fornita manualmente.
export const supabaseAnonKey = 
  getEnv('ANON_KEY') || 
  getEnv('SUPABASE_ANON_KEY') || 
  getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') || 
  getEnv('VITE_SUPABASE_ANON_KEY') || 
  'sb_publishable_w3UmOW8XYVSN19LIP_KpQg_uVJOVLsu';

// Placeholder per evitare crash immediati se la chiave manca. 
const clientKey = supabaseAnonKey || 'placeholder-key-to-prevent-crash';

export const supabase = createClient(supabaseUrl, clientKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// Helper per verificare la connessione
export const checkConnection = async () => {
    try {
        // Metodo A: Controlla se la chiave è valida interrogando i settings di auth 
        // (più sicuro che interrogare una tabella 'player' che potrebbe non esistere ancora)
        const { error } = await supabase.auth.getSession();
        
        if (error) {
            console.warn("⚠️ Connessione Supabase: Errore Auth.", error.message);
            return false;
        }

        // Se vuoi specificamente testare l'accesso ai dati (solo se la tabella 'player' esiste)
        if (supabaseAnonKey !== '' && clientKey !== 'placeholder-key-to-prevent-crash') {
           // Eseguiamo una query "leggera" (head: true) solo per vedere se abbiamo i permessi
           const { error: tableError } = await supabase.from('player').select('*', { count: 'exact', head: true });
           
           // Se l'errore è di autorizzazione (401) o chiave non valida
           if (tableError && (tableError.code === 'PGRST301' || tableError.message.includes('JWT'))) {
               console.warn("⚠️ Chiave Supabase non valida o permessi insufficienti.");
               return false;
           }
        }

        return true;
    } catch (e) {
        console.error("Errore connessione:", e);
        return false;
    }
};