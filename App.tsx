import React, { useState, useEffect, useRef } from 'react';
import { Search, Heart, LogOut, Lock, Calendar, Menu, X, Settings, User, KeyRound, ChevronDown, Star, Sparkles } from 'lucide-react';
import SessionHero from './components/SessionHero';
import CalendarWidget from './components/CalendarWidget';
import CharacterSheet from './components/CharacterSheet';
import Login from './components/Login';
import SessionsManager from './components/SessionsManager'; 
import MapsManager from './components/MapsManager'; 
import PasswordChangeModal from './components/PasswordChangeModal';
import PlayerNameConfirmModal from './components/PlayerNameConfirmModal';
import UsernameChangeModal from './components/UsernameChangeModal';
import { Session, PlayerDB } from './types';
import { supabase } from './services/supabaseClient';

const INITIAL_SESSION: Session = {
  id: 's-10',
  episodeNumber: 1,
  title: "L'Inizio dell'Avventura",
  date: new Date().toISOString().split('T')[0],
  description: "Benvenuti in D&D Cozy. Questa è la tua casetta felice nel Regno Lilla. Qui le storie sono dolci come marshmallow e i mostri sono solo peluche un po' arrabbiati!",
  imageUrl: 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2574&auto=format&fit=crop', 
};

type ViewState = 'home' | 'sessions' | 'maps' | 'characters';

const App: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentSessionData, setCurrentSessionData] = useState<Session>(INITIAL_SESSION);
  const [pastSessions, setPastSessions] = useState<Session[]>([]);
  const [showPasswordModal, setShowPasswordModal] = useState(false); 
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showNameConfirm, setShowNameConfirm] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerDB | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [nextEventDate, setNextEventDate] = useState<string | null>(null);
  const notificationContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    const initializeAuth = async () => {
        try {
            const { data: { session: initialSession } } = await supabase.auth.getSession();
            if (mounted) {
                if (initialSession) {
                    setSession(initialSession);
                    await checkUserProfile(initialSession.user.email);
                    fetchSessionData();
                    checkUpcomingNotifications();
                } else {
                    setLoading(false);
                }
            }
        } catch (error) {
            console.error("Auth error:", error);
            if (mounted) setLoading(false);
        }
    };
    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
        if (!mounted) return;
        if (event === 'SIGNED_IN') {
             setTimeout(() => {
                setSession(currentSession);
                if (currentSession?.user.email) {
                   checkUserProfile(currentSession.user.email);
                   fetchSessionData();
                   checkUpcomingNotifications();
                }
             }, 100);
        } 
        else if (event === 'SIGNED_OUT') {
            setSession(null);
            setCurrentPlayer(null);
            setLoading(false);
            setCurrentView('home');
        }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const checkUpcomingNotifications = async () => {
      try {
          // Usiamo la data locale per il confronto per evitare discrepanze di fuso orario (ISO è UTC)
          const now = new Date();
          const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
          
          const { data } = await supabase.from('calendar_events')
            .select('date')
            .gte('date', todayStr)
            .order('date', { ascending: true })
            .limit(1)
            .maybeSingle();
            
          if (data) {
              setNextEventDate(data.date);
              setNotificationCount(1);
          } else {
              setNotificationCount(0);
              setNextEventDate(null);
          }
      } catch (e) { console.error(e); }
  };

  const fetchSessionData = async () => {
    try {
        const { data, error } = await supabase.from('session').select('*').order('date', { ascending: false }).limit(10);
        if (error) return;
        if (data && data.length > 0) {
            const formatted: Session[] = data.map((s: any) => ({
                id: s.id, title: s.title, description: s.description, date: s.date, episodeNumber: s.episode_number,
                imageUrl: s.image_url || 'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?auto=format&fit=crop'
            }));
            setCurrentSessionData(formatted[0]);
            setPastSessions(formatted.slice(1));
        }
    } catch (err) { console.error(err); }
  };

  const checkUserProfile = async (email: string | undefined) => {
    if (!email) { setLoading(false); return; }
    try {
        const { data } = await supabase.from('player').select('*').eq('mail', email).single();
        if (data) {
            setCurrentPlayer(data as PlayerDB);
            if (data.is_player && data.onboarded === false) {
                setShowNameConfirm(true);
            }
        }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (loading) {
    return (
        <div className="min-h-screen bg-cozy-lillaLight flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <Heart className="w-16 h-16 text-cozy-lillaDark animate-float fill-cozy-lillaDark" />
                <p className="text-cozy-lillaDark font-pixel text-[10px] tracking-widest animate-pulse">Caricamento del Regno Lilla...</p>
            </div>
        </div>
    );
  }

  if (!session) return <Login />;

  return (
    <div className="min-h-screen bg-cozy-lillaLight text-cozy-brown font-sans selection:bg-cozy-lillaMid selection:text-white pb-20">
      <nav className="fixed top-6 left-6 right-6 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-6xl z-[100] transition-all duration-300 bg-white/95 backdrop-blur-xl border-4 border-cozy-lillaLight rounded-[32px] shadow-xl shadow-cozy-lilla/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button className="md:hidden text-cozy-lillaDark hover:scale-110 transition-transform" onClick={() => setMobileMenuOpen(true)}><Menu size={28} /></button>
          <div onClick={() => setCurrentView('home')} className="font-pixel text-cozy-lillaDark text-lg tracking-tighter cursor-pointer flex items-center gap-2">
            <Sparkles className="text-cozy-peach" size={20} fill="currentColor" />
            <span>Cozy <span className="text-cozy-lillaMid">DnD</span></span>
          </div>
          <ul className="hidden md:flex items-center gap-2 text-sm font-bold">
            {['home', 'sessions', 'characters', 'maps'].map((view) => (
              <li key={view} onClick={() => setCurrentView(view as ViewState)} className={`cursor-pointer px-5 py-2 rounded-full transition-all capitalize ${currentView === view ? 'bg-cozy-lillaDark text-white shadow-lg shadow-cozy-lilla/30' : 'text-cozy-brown hover:bg-cozy-lillaLight hover:text-cozy-lillaDark'}`}>
                {view === 'home' ? 'Regno' : view === 'sessions' ? 'Capitoli' : view === 'characters' ? 'Eroi' : 'Mappe'}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative" ref={notificationContainerRef}>
             <button className="relative bg-cozy-butter p-2.5 rounded-full text-cozy-peach hover:scale-110 transition-transform shadow-md border-2 border-white" onClick={() => setShowNotifications(!showNotifications)}>
                <Star className={`w-5 h-5 ${notificationCount > 0 ? 'fill-cozy-peach' : ''}`} />
                {notificationCount > 0 && <span className="absolute -top-1 -right-1 bg-cozy-lillaDark text-white text-[8px] v-5 h-5 rounded-full flex items-center justify-center font-pixel border-2 border-white">!</span>}
             </button>
             {showNotifications && (
                <div className="absolute right-0 top-14 w-72 bg-white/95 backdrop-blur-xl jrpg-box z-50 p-2 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-3 border-b-2 border-cozy-lillaLight bg-cozy-lillaLight/30"><h4 className="font-pixel text-[10px] text-cozy-lillaDark">Messaggi dal Regno</h4></div>
                    <div className="max-h-64 overflow-y-auto">
                        {notificationCount > 0 ? (
                            <div className="p-4 hover:bg-cozy-lillaLight/20 transition-colors cursor-pointer flex gap-3 items-start border-b border-cozy-lillaLight/20">
                                <div className="bg-cozy-mint p-2 rounded-full text-green-600"><Sparkles size={18} /></div>
                                <div><p className="text-sm font-bold text-cozy-brown">Prossima Sessione!</p><p className="text-xs text-gray-500">Ti aspettiamo il {nextEventDate && new Date(nextEventDate).toLocaleDateString('it-IT')}.</p></div>
                            </div>
                        ) : <div className="p-8 text-center text-gray-400 text-sm"><Star size={24} className="mx-auto mb-2 opacity-30" />Tutto tranquillo nel regno.</div>}
                    </div>
                </div>
             )}
          </div>
          
          <div className="hidden md:flex items-center gap-3 relative">
             <div onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} className="flex items-center gap-2 cursor-pointer group bg-cozy-lillaLight/40 p-1.5 pr-3 rounded-full hover:bg-cozy-lillaLight/60 transition-all">
                <div className="w-10 h-10 rounded-full bg-cozy-lillaDark flex items-center justify-center font-pixel text-[10px] text-white select-none shadow-lg border-2 border-white overflow-hidden">
                    {currentPlayer ? currentPlayer.name.charAt(0).toUpperCase() : '?'}
                </div>
                <ChevronDown size={14} className={`text-cozy-lillaDark transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
             </div>
             {isUserMenuOpen && (
                <div className="absolute right-0 top-14 w-56 bg-white/95 backdrop-blur-xl jrpg-box z-[110] p-1 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                    <div className="p-4 border-b-2 border-cozy-lillaLight bg-cozy-lillaLight/30 rounded-t-2xl">
                        <p className="text-xs font-pixel text-cozy-lillaDark truncate">{currentPlayer?.name || "Eroe"}</p>
                        <p className="text-[10px] text-gray-500 truncate">{session?.user?.email}</p>
                    </div>
                    <div className="py-2 px-1">
                        <button onClick={() => setShowUsernameModal(true)} className="w-full text-left px-4 py-2 text-sm text-cozy-brown hover:bg-cozy-lillaLight/30 hover:text-cozy-lillaDark flex items-center gap-2 transition-colors rounded-lg"><User size={16} /> Identità</button>
                        <button onClick={() => setShowPasswordModal(true)} className="w-full text-left px-4 py-2 text-sm text-cozy-brown hover:bg-cozy-lillaLight/30 hover:text-cozy-lillaDark flex items-center gap-2 transition-colors rounded-lg"><KeyRound size={16} /> Password</button>
                        <button onClick={() => supabase.auth.signOut()} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 flex items-center gap-2 transition-colors rounded-lg mt-1 pt-2 border-t border-gray-100"><LogOut size={16} /> Saluta il Regno</button>
                    </div>
                </div>
             )}
          </div>
        </div>
      </nav>

      <main className="pt-36 px-6 md:px-12 max-w-[1600px] mx-auto">
        {currentView === 'home' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 xl:col-span-9 space-y-12">
              <SessionHero session={currentSessionData} onUpdateSession={() => {}} onReadSession={() => setCurrentView('sessions')} onViewDetails={() => setCurrentView('sessions')} />
              {pastSessions.length > 0 && (
                <section className="bg-white/40 backdrop-blur-sm rounded-[40px] p-8 md:p-10 border-4 border-dotted border-cozy-lillaLight/40">
                  <h3 className="font-pixel text-[10px] text-cozy-lillaDark mb-8 tracking-widest flex items-center gap-2 uppercase">
                    <Heart size={14} fill="currentColor" /> Album dei Ricordi
                  </h3>
                  <div className="flex gap-6 overflow-x-auto no-scrollbar pb-2">
                    {pastSessions.map((s) => (
                      <div 
                        key={s.id} 
                        onClick={() => setCurrentView('sessions')} 
                        className="min-w-[280px] h-44 bg-white rounded-[32px] relative group cursor-pointer overflow-hidden transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-cozy-lilla/30 border-4 border-white"
                      >
                        <img 
                            src={s.imageUrl} 
                            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" 
                            alt={s.title} 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-cozy-lillaDark/60 via-transparent to-transparent"></div>
                        <div className="absolute bottom-4 left-5 right-5">
                            <p className="text-white font-pixel text-[8px] leading-relaxed line-clamp-2 uppercase drop-shadow-md">
                                Cap. {s.episodeNumber}: {s.title}
                            </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
            <div className="lg:col-span-4 xl:col-span-3">
              <CalendarWidget onEventChange={checkUpcomingNotifications} />
            </div>
          </div>
        ) : currentView === 'sessions' ? <SessionsManager currentPlayer={currentPlayer} onBack={() => setCurrentView('home')} /> 
          : currentView === 'characters' ? <CharacterSheet currentPlayer={currentPlayer} onBack={() => setCurrentView('home')} />
          : currentView === 'maps' ? <MapsManager currentPlayer={currentPlayer} onBack={() => setCurrentView('home')} />
          : null}
      </main>

      {showPasswordModal && <PasswordChangeModal onClose={() => setShowPasswordModal(false)} userEmail={session?.user?.email} />}
      {showUsernameModal && currentPlayer && <UsernameChangeModal player={currentPlayer} onClose={() => setShowUsernameModal(false)} onUpdate={(n) => setCurrentPlayer(p => p ? {...p, name: n} : null)} />}
      {showNameConfirm && <PlayerNameConfirmModal player={currentPlayer!} onComplete={(n) => { setShowNameConfirm(false); setCurrentPlayer(p => p ? {...p, name: n, onboarded: true} : null); }} />}
    </div>
  );
};

export default App;