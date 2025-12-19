import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Heart, Sparkles, Star } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEntering, setIsEntering] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password: password.trim(),
        });
        if (error) throw error;
        setIsEntering(true);
    } catch (err: any) {
      setError(err.message === "Invalid login credentials" ? "Chiave d'accesso errata!" : err.message);
    } finally {
        if (!isEntering) setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden bg-[#F9F5FF]">
      
      {/* Absolute Lilla Magic Background */}
      <div className="absolute inset-0 z-0">
        {/* Fine texture overlay */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/rice-paper.png")` }}></div>

        {/* Deep Lilla Gradients (The Nebula) */}
        <div className="absolute top-[-15%] left-[-10%] w-[800px] h-[800px] bg-cozy-lillaLight rounded-full blur-[150px] opacity-60 animate-pulse"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[900px] h-[900px] bg-cozy-lillaMid/40 rounded-full blur-[160px] animate-pulse delay-1000"></div>
        <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] bg-cozy-lillaDark/20 rounded-full blur-[120px] animate-pulse delay-500"></div>
        <div className="absolute bottom-[20%] left-[15%] w-96 h-96 bg-cozy-lilla/30 rounded-full blur-[100px] animate-pulse"></div>

        {/* Floating Magic Particles - All Lilla tones */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           {[...Array(40)].map((_, i) => (
             <div 
               key={i}
               className="absolute animate-float opacity-30"
               style={{
                 top: `${Math.random() * 100}%`,
                 left: `${Math.random() * 100}%`,
                 animationDelay: `${Math.random() * 10}s`,
                 animationDuration: `${6 + Math.random() * 12}s`,
                 transform: `scale(${0.3 + Math.random() * 1.2})`
               }}
             >
               {i % 3 === 0 ? (
                 <Star size={18} className="text-cozy-lillaDark" fill="currentColor" />
               ) : i % 3 === 1 ? (
                 <Heart size={16} className="text-cozy-lillaMid" fill="currentColor" />
               ) : (
                 <Sparkles size={20} className="text-cozy-lilla" />
               )}
             </div>
           ))}
        </div>
      </div>

      {/* Login Card - Marshmallow JRPG Style */}
      <div 
        className={`z-10 jrpg-box p-12 w-full max-w-[440px] flex flex-col items-center justify-center transition-all duration-[800ms] ease-out border-4 border-white backdrop-blur-xl bg-white/80 shadow-[0_20px_60px_-15px_rgba(149,117,205,0.3)] ${isEntering ? 'opacity-0 scale-90 blur-xl translate-y-12' : 'opacity-100 scale-100'}`}
      >
        <div className="relative mb-6">
            <Heart className="w-16 h-16 text-cozy-lillaDark animate-float fill-cozy-lillaDark shadow-xl shadow-cozy-lillaDark/20" />
            <Sparkles className="absolute -top-2 -right-2 text-cozy-lillaMid animate-pulse" />
        </div>

        <h1 className="font-pixel text-[10px] text-cozy-brown text-center leading-loose mb-1 uppercase tracking-[0.2em]">
          Dungeons & <span className="text-cozy-lillaDark">Dragonite</span>
        </h1>
        <p className="font-bold text-cozy-lillaDark/60 text-[10px] mb-10 tracking-widest text-center uppercase">Il Regno Lilla</p>

        {error && (
          <div className="bg-red-50 border-2 border-red-100 text-red-500 px-4 py-3 rounded-2xl text-[11px] mb-6 font-bold animate-pulse text-center w-full">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="flex flex-col gap-5 w-full">
          <div className="space-y-2">
            <label className="font-pixel text-[8px] text-cozy-brown/40 pl-4 uppercase tracking-widest">Identità</label>
            <input
              type="email"
              placeholder="Email"
              className="w-full bg-cozy-lillaLight/30 rounded-[24px] px-6 py-4 border-2 border-cozy-lillaLight focus:border-cozy-lilla focus:bg-white outline-none placeholder-cozy-lillaDark/30 transition-all shadow-inner font-bold text-cozy-brown"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="font-pixel text-[8px] text-cozy-brown/40 pl-4 uppercase tracking-widest">Parola Magica</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full bg-cozy-lillaLight/30 rounded-[24px] px-6 py-4 border-2 border-cozy-lillaLight focus:border-cozy-lilla focus:bg-white outline-none placeholder-cozy-lillaDark/30 transition-all shadow-inner font-bold text-cozy-brown"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading || isEntering}
            className="bg-cozy-lillaDark hover:bg-indigo-600 text-white font-bold py-5 rounded-[24px] mt-6 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-cozy-lillaDark/30 border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 text-lg flex items-center justify-center gap-2"
          >
            {loading ? (isEntering ? 'Portale Aperto!' : 'Sussurrando Incanti...') : 'Entra nel Regno'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t-2 border-dotted border-cozy-lillaLight w-full text-center">
            <p className="text-[9px] text-cozy-brown/50 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                <Star size={12} fill="currentColor" className="text-cozy-lillaMid" /> Un'avventura indimenticabile ti aspetta
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;