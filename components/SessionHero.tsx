import React from 'react';
import { Play, Info, Heart, Star, Sparkles, Calendar } from 'lucide-react';
import { Session } from '../types';

interface SessionHeroProps {
  session: Session;
  onUpdateSession: (title: string, desc: string) => void;
  onReadSession: () => void;
  onViewDetails: () => void;
}

const SessionHero: React.FC<SessionHeroProps> = ({ session, onReadSession, onViewDetails }) => {
  return (
    <div className="relative w-full rounded-[48px] overflow-hidden bg-white/70 backdrop-blur-md border-4 border-white shadow-[0_20px_50px_-12px_rgba(149,117,205,0.2)] group transition-all duration-500 hover:shadow-cozy-lilla/40">
      <div className="flex flex-col md:flex-row min-h-[340px]">
        
        {/* Poster Side - More balanced ratio */}
        <div className="w-full md:w-[35%] h-64 md:h-auto relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-white/90 via-transparent to-transparent z-10" />
          <img 
            src={session.imageUrl} 
            alt={session.title} 
            className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-105"
          />
          <div className="absolute top-6 left-6 z-20 flex flex-col gap-3">
            <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-lg flex items-center gap-2 border border-cozy-lillaLight">
                <Heart size={16} className="text-cozy-lillaDark fill-cozy-lillaDark animate-pulse" />
                <span className="font-pixel text-[8px] text-cozy-lillaDark">LIVE</span>
            </div>
          </div>
        </div>

        {/* Content Side */}
        <div className="w-full md:w-[65%] p-8 md:p-10 flex flex-col justify-center relative">
          {/* Subtle Decorative Sparkle */}
          <div className="absolute -top-4 -right-4 p-8 opacity-20 pointer-events-none group-hover:rotate-12 transition-transform duration-700">
            <Sparkles size={80} className="text-cozy-lillaMid" />
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-4">
             <div className="flex items-center gap-2 bg-cozy-lillaDark text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md">
               Capitolo {session.episodeNumber}
             </div>
             <div className="flex items-center gap-2 bg-cozy-lillaLight/60 text-cozy-lillaDark px-4 py-1.5 rounded-full text-[10px] font-bold border border-cozy-lillaLight">
               <Calendar size={12} />
               {new Date(session.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}
             </div>
          </div>

          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-cozy-brown mb-4 leading-tight tracking-tight group-hover:text-cozy-lillaDark transition-colors">
            {session.title}
          </h1>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-1.5 bg-cozy-mint/20 px-3 py-1 rounded-full text-green-600 text-[10px] font-bold border border-green-200">
               <Star size={12} fill="currentColor" /> 100% Cozy
            </div>
            <div className="text-cozy-lillaDark/40 font-bold text-[10px] uppercase tracking-widest">Ruolo • Magia • Amicizia</div>
          </div>

          <p className="text-gray-500 text-sm md:text-base mb-8 leading-relaxed max-w-xl line-clamp-3 font-medium italic">
            "{session.description}"
          </p>

          <div className="flex flex-wrap gap-4 mt-auto">
            <button 
                onClick={onReadSession}
                className="flex items-center justify-center space-x-3 bg-cozy-lillaDark text-white px-8 py-3.5 rounded-full font-bold hover:scale-105 transition-all shadow-lg shadow-cozy-lillaDark/30 text-sm border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1"
            >
              <Play fill="currentColor" size={16} />
              <span>Leggi Diario</span>
            </button>
            <button 
                onClick={onViewDetails}
                className="flex items-center justify-center space-x-3 bg-white text-cozy-lillaDark px-8 py-3.5 rounded-full font-bold hover:bg-cozy-lillaLight transition-all border-2 border-cozy-lillaLight text-sm shadow-sm"
            >
              <Info size={16} />
              <span>Dettagli</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Harmonious Glow Effect */}
      <div className="absolute inset-0 border-2 border-white/50 rounded-[48px] pointer-events-none group-hover:border-cozy-lillaMid/30 transition-colors duration-500"></div>
    </div>
  );
};

export default SessionHero;