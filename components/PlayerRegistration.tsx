import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { Save, Mail, User as UserIcon, ArrowLeft, Heart, Sparkles, Star } from 'lucide-react';

interface PlayerRegistrationProps {
  userEmail: string;
  onComplete: () => void;
  onBack: () => void;
}

const PlayerRegistration: React.FC<PlayerRegistrationProps> = ({ userEmail, onComplete, onBack }) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (userEmail) {
      const nameFromEmail = userEmail.split('@')[0];
      setName(nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1));
    }
  }, [userEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('player')
        .insert({
          mail: userEmail,
          name: name,
          is_player: true,
          created_at: new Date().toISOString(),
          onboarded: true 
        });

      if (insertError) throw insertError;
      onComplete();

    } catch (err: any) {
      console.error("Errore salvataggio profilo:", err);
      setError("Impossibile salvare il profilo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#F9F5FF] flex items-center justify-center p-4">
      
      {/* Harmonious Magic Background - Lilla Edition */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Base Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#F9F5FF] via-cozy-lillaLight/50 to-cozy-lilla/40"></div>
        
        {/* Lilla Nebula Background Orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl max-h-4xl bg-cozy-lilla/30 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-cozy-lillaMid/30 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-cozy-lillaDark/10 rounded-full blur-[100px]"></div>
        
        {/* Floating magic stars to fill the space */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
           {[...Array(25)].map((_, i) => (
             <div 
               key={i}
               className="absolute animate-float"
               style={{
                 top: `${Math.random() * 100}%`,
                 left: `${Math.random() * 100}%`,
                 animationDelay: `${Math.random() * 5}s`,
                 animationDuration: `${6 + Math.random() * 6}s`,
                 transform: `scale(${0.4 + Math.random()})`
               }}
             >
               {i % 2 === 0 ? (
                 <Star size={Math.random() * 20 + 10} className="text-cozy-lillaMid" fill="currentColor" />
               ) : (
                 <Sparkles size={Math.random() * 15 + 10} className="text-cozy-lilla" />
               )}
             </div>
           ))}
        </div>
      </div>

      <div className="bg-white/85 backdrop-blur-2xl w-full max-w-md p-10 rounded-[40px] border-4 border-white shadow-[0_30px_100px_-20px_rgba(149,117,205,0.4)] relative overflow-hidden z-10 jrpg-box border-none">
        
        <button 
            onClick={onBack}
            className="absolute top-6 left-6 text-cozy-lillaDark/40 hover:text-cozy-lillaDark transition-all flex items-center gap-1 text-[10px] uppercase font-pixel tracking-tighter"
        >
            <ArrowLeft size={16} /> Indietro
        </button>

        <div className="flex flex-col items-center mb-8 mt-4">
            <div className="bg-cozy-lillaLight p-4 rounded-full mb-4 shadow-lg border-2 border-white">
                <UserIcon size={32} className="text-cozy-lillaDark" />
            </div>
            <h2 className="text-2xl font-extrabold text-cozy-brown mb-1 text-center">Identità nel Regno</h2>
            <p className="text-cozy-lillaDark/60 text-center text-[10px] font-bold uppercase tracking-widest">
              L'ultimo passo, Eroe.
            </p>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-100 text-red-500 px-4 py-3 rounded-2xl mb-6 text-xs font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-[10px] font-pixel uppercase tracking-widest text-cozy-lillaDark/40 mb-2 pl-4">
                Email Verificata
            </label>
            <div className="w-full bg-cozy-lillaLight/20 border-2 border-cozy-lillaLight rounded-[24px] px-6 py-4 text-cozy-lillaDark/40 font-bold flex items-center gap-3">
                <Mail size={16} /> {userEmail}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-pixel uppercase tracking-widest text-cozy-lillaDark/40 mb-2 pl-4">
                Nome Giocatore
            </label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border-2 border-cozy-lillaLight rounded-[24px] px-6 py-4 text-cozy-brown font-bold focus:outline-none focus:border-cozy-lilla transition-all shadow-inner"
              placeholder="Es. Gandalf"
              required
            />
          </div>

          <div className="p-4 bg-cozy-lillaLight/30 border-2 border-dotted border-cozy-lillaMid rounded-3xl text-[10px] text-cozy-brown/60 text-center font-bold">
            <Sparkles size={14} className="mx-auto mb-2 text-cozy-lillaDark" />
            Il tuo ruolo sarà impostato come <strong className="text-cozy-lillaDark uppercase">Giocatore</strong>.
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-cozy-lillaDark hover:bg-indigo-600 text-white font-bold py-5 rounded-[24px] transition-all flex items-center justify-center gap-2 shadow-xl shadow-cozy-lillaDark/30 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 text-lg"
          >
            {loading ? 'Salvataggio...' : 'Conferma e Entra'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default PlayerRegistration;