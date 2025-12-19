import React, { useEffect, useState, useRef } from 'react';
import { supabase, supabaseUrl, supabaseAnonKey } from '../services/supabaseClient';
import { createClient } from '@supabase/supabase-js';
import { CharacterDB, PlayerDB } from '../types';
import { Shield, User, Crown, Sword, Scroll, Zap, Plus, X, Save, Lock, ChevronDown, Sparkles, Image as ImageIcon, Type, ArrowLeft, Palette, Eye, AlignLeft, Fingerprint, Activity, TrendingUp, UploadCloud, Loader, Edit, Star, VenetianMask } from 'lucide-react';

// --- COSTANTI DND ---
export const DND_CLASSES = [
  { id: 'barbarian', label: 'Barbaro', icon: '🪓' },
  { id: 'bard',      label: 'Bardo',     icon: '🎵' }, 
  { id: 'cleric',    label: 'Chierico',  icon: '🙏' },
  { id: 'druid',     label: 'Druido',    icon: '🍃' },
  { id: 'fighter',   label: 'Guerriero', icon: '⚔️' },
  { id: 'monk',      label: 'Monaco',    icon: '👊' },
  { id: 'paladin',   label: 'Paladino',  icon: '🛡️' },
  { id: 'ranger',    label: 'Ranger',    icon: '🏹' },
  { id: 'rogue',     label: 'Ladro',     icon: '🗡️' },
  { id: 'sorcerer',  label: 'Stregone',  icon: '🔥' },
  { id: 'warlock',   label: 'Warlock',   icon: '👁️' },
  { id: 'wizard',    label: 'Mago',      icon: '✨' },
  { id: 'artificer', label: 'Artefice',  icon: '🔧' },
];

export const DND_RACES = [
  { id: 'human',      label: 'Umano' },
  { id: 'elf',        label: 'Elfo' },
  { id: 'dwarf',      label: 'Nano' },
  { id: 'halfling',   label: 'Halfling' },
  { id: 'gnome',      label: 'Gnomo' },
  { id: 'dragonborn', label: 'Dragonide' },
  { id: 'tiefling',   label: 'Tiefling' },
  { id: 'half_elf',   label: 'Mezzelfo' },
  { id: 'half_orc',   label: 'Mezzorco' },
];

const getModifier = (score: number | '') => {
    if (score === '') return '';
    const val = Number(score);
    const mod = Math.floor((val - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
};

interface CharacterSheetProps {
  currentPlayer: PlayerDB | null;
  onBack?: () => void;
}

const CharacterSheet: React.FC<CharacterSheetProps> = ({ currentPlayer, onBack }) => {
  const [characters, setCharacters] = useState<CharacterDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCharId, setEditingCharId] = useState<number | null>(null);
  const [selectedChar, setSelectedChar] = useState<CharacterDB | null>(null);
  
  const isDm = currentPlayer?.is_player === false;
  
  const [newPlayerName, setNewPlayerName] = useState(''); 
  const [newPlayerEmail, setNewPlayerEmail] = useState('');
  const [newPlayerPassword, setNewPlayerPassword] = useState(''); 
  const [newCharName, setNewCharName] = useState('');
  const [newCharRace, setNewCharRace] = useState('');
  const [newCharClass, setNewCharClass] = useState('');
  const [newCharImage, setNewCharImage] = useState('');
  const [newCharDesc, setNewCharDesc] = useState('');
  
  // Physical features
  const [newGender, setNewGender] = useState('');
  const [newSkin, setNewSkin] = useState('');
  const [newHair, setNewHair] = useState('');
  const [newEyes, setNewEyes] = useState('');
  const [newMarks, setNewMarks] = useState('');

  const [statStr, setStatStr] = useState<number | ''>('');
  const [statDex, setStatDex] = useState<number | ''>('');
  const [statCon, setStatCon] = useState<number | ''>('');
  const [statInt, setStatInt] = useState<number | ''>('');
  const [statWis, setStatWis] = useState<number | ''>('');
  const [statCha, setStatCha] = useState<number | ''>('');

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { fetchData(); }, [currentPlayer]);

  const fetchData = async () => {
    if (!currentPlayer) { setLoading(false); return; }
    try {
      setLoading(true);
      let query = supabase.from('character').select('*, player:player_id (name, mail)');
      if (currentPlayer.is_player === true) query = query.eq('player_id', currentPlayer.id);
      const { data: charsData, error: charsError } = await query;
      if (charsError) setErrorMsg("Impossibile scaricare la lista dei personaggi.");
      else setCharacters(charsData as CharacterDB[]);
    } catch (err) { console.error(err); setErrorMsg("Errore imprevisto."); } finally { setLoading(false); }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setIsUploading(true);
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `char_${Date.now()}.${fileExt}`;
        const filePath = `characters/${fileName}`;
        const { error } = await supabase.storage.from('campaign-images').upload(filePath, file);
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('campaign-images').getPublicUrl(filePath);
        setNewCharImage(publicUrl);
    } catch (error: any) { alert("Errore caricamento: " + error.message); } finally { setIsUploading(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPlayer) return;
    setIsSaving(true);
    try {
        if (currentPlayer.is_player === true || editingCharId) {
            const charData = {
                name: newCharName, race: newCharRace, class: newCharClass,
                image_url: newCharImage || null, description: newCharDesc || null,
                gender: newGender || null, skin: newSkin || null, hair: newHair || null,
                eyes: newEyes || null, distinguishing_marks: newMarks || null,
                str: statStr === '' ? null : statStr, dex: statDex === '' ? null : statDex,
                con: statCon === '' ? null : statCon, int: statInt === '' ? null : statInt,
                wis: statWis === '' ? null : statWis, cha: statCha === '' ? null : statCha
            };
            let error;
            if (editingCharId) error = (await supabase.from('character').update(charData).eq('id', editingCharId)).error;
            else error = (await supabase.from('character').insert({ player_id: currentPlayer.id, ...charData })).error;
            if (error) throw error;
        } else {
            const cleanEmail = newPlayerEmail.trim().toLowerCase();
            const cleanPassword = newPlayerPassword.trim();
            const cleanName = newPlayerName.trim();
            const tempSupabase = createClient(supabaseUrl, supabaseAnonKey);
            const { error: authError } = await tempSupabase.auth.signUp({
                email: cleanEmail, password: cleanPassword, options: { data: { full_name: cleanName } }
            });
            if (authError) throw authError;
            const { error: dbError } = await supabase.from('player').insert({
                mail: cleanEmail, name: cleanName, is_player: true, onboarded: false
            });
            if (dbError) throw dbError;
            alert("Giocatore aggiunto!");
        }
        setShowAddForm(false); resetForm(); await fetchData();
    } catch (err: any) { alert("Errore: " + err.message); } finally { setIsSaving(false); }
  };

  const resetForm = () => {
      setEditingCharId(null); setNewPlayerName(''); setNewPlayerEmail(''); setNewPlayerPassword('');
      setNewCharName(''); setNewCharRace(''); setNewCharClass(''); setNewCharImage('');
      setNewCharDesc(''); setStatStr(''); setStatDex('');
      setStatCon(''); setStatInt(''); setStatWis(''); setStatCha('');
      setNewGender(''); setNewSkin(''); setNewHair(''); setNewEyes(''); setNewMarks('');
  };

  const handleEditClick = (char: CharacterDB) => {
      setSelectedChar(null);
      setEditingCharId(char.id);
      setNewCharName(char.name);
      setNewCharRace(char.race);
      setNewCharClass(char.class);
      setNewCharImage(char.image_url || '');
      setNewCharDesc(char.description || '');
      setNewGender(char.gender || '');
      setNewSkin(char.skin || '');
      setNewHair(char.hair || '');
      setNewEyes(char.eyes || '');
      setNewMarks(char.distinguishing_marks || '');
      setStatStr(char.str || '');
      setStatDex(char.dex || '');
      setStatCon(char.con || '');
      setStatInt(char.int || '');
      setStatWis(char.wis || '');
      setStatCha(char.cha || '');
      setShowAddForm(true);
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div className="flex items-center gap-4">
                {onBack && (
                    <button onClick={onBack} className="bg-white p-3 rounded-full text-cozy-lillaDark border-2 border-cozy-lilla shadow-lg hover:scale-110 transition-transform">
                        <ArrowLeft size={20} />
                    </button>
                )}
                <h2 className="text-3xl md:text-4xl font-extrabold text-cozy-brown flex items-center gap-3 drop-shadow-sm">
                {currentPlayer?.is_player === false ? (
                    <>
                    <Crown className="text-cozy-lillaMid" size={32} />
                    <span>Gestione Giocatori & Eroi</span>
                    </>
                ) : (
                    <div className="flex items-center gap-3">
                        <User className="text-cozy-lillaDark" size={32} />
                        <span>Il tuo Eroe</span>
                    </div>
                )}
                </h2>
            </div>
            
            {(currentPlayer?.is_player === false || characters.length === 0) && (
                <button 
                    onClick={() => { resetForm(); setShowAddForm(!showAddForm); }}
                    className={`flex items-center justify-center gap-2 font-bold px-8 py-4 rounded-full transition-all border-b-4 active:border-b-0 active:translate-y-1 ${
                        showAddForm 
                            ? 'bg-red-50 border-red-300 text-red-600' 
                            : 'bg-cozy-lillaDark text-white border-indigo-700 shadow-xl shadow-cozy-lilla/30'
                    }`}
                >
                    {showAddForm ? <X size={24}/> : <Plus size={24}/>}
                    <span className="text-lg">
                        {showAddForm ? 'Annulla' : (currentPlayer?.is_player ? 'Crea il tuo Eroe' : 'Aggiungi Giocatore')}
                    </span>
                </button>
            )}
        </div>

        {showAddForm && (
            <div className="jrpg-box p-10 mb-12 animate-in slide-in-from-top-4 bg-white shadow-2xl overflow-hidden">
                <h3 className="text-2xl font-bold text-cozy-brown mb-8 flex items-center gap-3">
                    <Sparkles className="text-cozy-lillaDark" fill="currentColor" />
                    {editingCharId ? 'Ritocca il Destino' : (currentPlayer?.is_player ? "Forgia il tuo Avatar" : "Inizia un Nuovo Diario")}
                </h3>
                
                <form onSubmit={handleSave} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {!currentPlayer?.is_player && !editingCharId && (
                            <>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Nome Giocatore</label>
                                    <input required type="text" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner" value={newPlayerName} onChange={e => setNewPlayerName(e.target.value)} placeholder="Es. Swen" />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Email</label>
                                    <input required type="email" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner" value={newPlayerEmail} onChange={e => setNewPlayerEmail(e.target.value)} placeholder="mail@regno.it" />
                                </div>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Password Temporanea</label>
                                    <input required type="text" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner" value={newPlayerPassword} onChange={e => setNewPlayerPassword(e.target.value)} placeholder="••••••••" />
                                </div>
                            </>
                        )}

                        {(currentPlayer?.is_player || editingCharId) && (
                            <>
                                <div className="col-span-1 md:col-span-2">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Nome Eroe</label>
                                    <input required className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner text-xl" value={newCharName} onChange={e => setNewCharName(e.target.value)} />
                                </div>
                                
                                <div>
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Razza</label>
                                    <select required className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner" value={newCharRace} onChange={e => setNewCharRace(e.target.value)}>
                                        <option value="">Seleziona...</option>
                                        {DND_RACES.map(race => (<option key={race.id} value={race.label}>{race.label}</option>))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Classe</label>
                                    <select required className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner" value={newCharClass} onChange={e => setNewCharClass(e.target.value)}>
                                        <option value="">Seleziona...</option>
                                        {DND_CLASSES.map(cls => (<option key={cls.id} value={cls.label}>{cls.icon} {cls.label}</option>))}
                                    </select>
                                </div>

                                <div className="col-span-full">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-4 block tracking-widest">Aspetto Fisico</label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-cozy-lillaLight/20 p-6 rounded-[32px] border-2 border-dotted border-cozy-lillaLight">
                                        <div>
                                            <label className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-2 block">Genere</label>
                                            <input type="text" className="w-full bg-white border border-cozy-lillaLight rounded-xl p-3 text-sm font-bold" value={newGender} onChange={e => setNewGender(e.target.value)} placeholder="Es. Maschio" />
                                        </div>
                                        <div>
                                            <label className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-2 block">Pelle</label>
                                            <input type="text" className="w-full bg-white border border-cozy-lillaLight rounded-xl p-3 text-sm font-bold" value={newSkin} onChange={e => setNewSkin(e.target.value)} placeholder="Es. Ambrata" />
                                        </div>
                                        <div>
                                            <label className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-2 block">Capelli</label>
                                            <input type="text" className="w-full bg-white border border-cozy-lillaLight rounded-xl p-3 text-sm font-bold" value={newHair} onChange={e => setNewHair(e.target.value)} placeholder="Es. Neri" />
                                        </div>
                                        <div>
                                            <label className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-2 block">Occhi</label>
                                            <input type="text" className="w-full bg-white border border-cozy-lillaLight rounded-xl p-3 text-sm font-bold" value={newEyes} onChange={e => setNewEyes(e.target.value)} placeholder="Es. Azzurri" />
                                        </div>
                                        <div className="col-span-full">
                                            <label className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-2 block">Segni Particolari</label>
                                            <input type="text" className="w-full bg-white border border-cozy-lillaLight rounded-xl p-3 text-sm font-bold" value={newMarks} onChange={e => setNewMarks(e.target.value)} placeholder="Es. Cicatrice sull'occhio sinistro" />
                                        </div>
                                    </div>
                                </div>

                                <div className="col-span-full">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Biografia & Destino</label>
                                    <textarea className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-6 text-cozy-brown font-medium focus:border-cozy-lillaMid outline-none shadow-inner h-32" value={newCharDesc} onChange={e => setNewCharDesc(e.target.value)} placeholder="Racconta la tua storia..." />
                                </div>

                                <div className="col-span-full">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-4 block tracking-widest">Attributi</label>
                                    <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                                        {[
                                            { label: 'FOR', state: statStr, setState: setStatStr },
                                            { label: 'DES', state: statDex, setState: setStatDex },
                                            { label: 'COS', state: statCon, setState: setStatCon },
                                            { label: 'INT', state: statInt, setState: setStatInt },
                                            { label: 'SAG', state: statWis, setState: setStatWis },
                                            { label: 'CAR', state: statCha, setState: setStatCha },
                                        ].map((stat, i) => (
                                            <div key={i} className="flex flex-col items-center gap-2">
                                                <span className="text-[8px] font-pixel text-cozy-brown/40">{stat.label}</span>
                                                <input type="number" className="w-full bg-white border-2 border-cozy-lillaLight rounded-2xl p-3 text-center font-bold text-lg" value={stat.state} onChange={e => stat.setState(e.target.value === '' ? '' : parseInt(e.target.value))} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="col-span-full">
                                    <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Ritratto Eroe</label>
                                    <div onClick={() => fileInputRef.current?.click()} className="w-full h-40 border-4 border-dotted border-cozy-lillaLight rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-cozy-lillaLight/20 transition-all overflow-hidden bg-cozy-cream">
                                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => e.target.files && handleFileUpload(e.target.files[0])}/>
                                        {isUploading ? <Loader size={32} className="animate-spin text-cozy-lillaDark" /> : newCharImage ? <img src={newCharImage} className="w-full h-full object-cover"/> : <div className="text-center text-gray-400"><UploadCloud size={32} className="mx-auto mb-2"/><p className="text-[8px] font-pixel uppercase tracking-widest">Carica Ritratto</p></div>}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                    
                    <button disabled={isSaving} type="submit" className="w-full md:w-max mx-auto bg-cozy-lillaDark text-white font-bold px-16 py-5 rounded-full shadow-2xl border-b-4 border-indigo-700 flex items-center justify-center gap-4 active:border-b-0 active:translate-y-1 transition-all hover:scale-105">
                        <Save size={24} /> <span className="text-xl">{isSaving ? 'Salvataggio...' : 'Conferma Eroe'}</span>
                    </button>
                </form>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-12">
          {characters.map((char) => (
            <div key={char.id} onClick={() => setSelectedChar(char)} className="jrpg-box border-none bg-white p-0 overflow-hidden transform hover:scale-[1.03] transition-all cursor-pointer group shadow-xl hover:shadow-2xl hover:shadow-cozy-lilla/30">
              <div className="h-40 bg-cozy-lillaLight relative overflow-hidden">
                  {char.image_url ? <img src={char.image_url} alt={char.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" /> : <div className="absolute inset-0 bg-gradient-to-br from-cozy-lillaLight to-cozy-lillaMid"></div>}
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
                  <div className="absolute top-4 left-6 flex gap-1 z-10">
                    {[1,2,3].map(i => <Star key={i} size={14} fill="currentColor" className="text-cozy-lillaDark drop-shadow-md" />)}
                  </div>
              </div>

              <div className="p-10 pt-0 relative">
                 <div className="w-24 h-24 rounded-full bg-white border-4 border-white -mt-12 mb-6 flex items-center justify-center text-3xl font-pixel text-cozy-lillaMid shadow-2xl overflow-hidden relative z-10">
                    {char.image_url ? <img src={char.image_url} alt="Avatar" className="w-full h-full object-cover" /> : char.name.charAt(0).toUpperCase()}
                 </div>

                 <h3 className="text-3xl font-extrabold text-cozy-brown leading-tight mb-8 tracking-tight">{char.name}</h3>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-cozy-cream p-4 rounded-3xl border-2 border-cozy-lillaLight/40 flex flex-col items-center shadow-sm">
                        <Sword size={20} className="text-cozy-lillaDark mb-2" />
                        <span className="text-[10px] font-pixel text-cozy-brown/50 uppercase tracking-tighter mb-1">Classe</span>
                        <span className="text-base font-bold text-cozy-brown">{char.class}</span>
                    </div>
                    <div className="bg-cozy-cream p-4 rounded-3xl border-2 border-cozy-lillaLight/40 flex flex-col items-center shadow-sm">
                        <Scroll size={20} className="text-cozy-lillaMid mb-2" />
                        <span className="text-[10px] font-pixel text-cozy-brown/50 uppercase tracking-tighter mb-1">Razza</span>
                        <span className="text-base font-bold text-cozy-brown">{char.race}</span>
                    </div>
                 </div>

                 <div className="mt-10 pt-6 border-t-4 border-dotted border-cozy-lillaLight/30 flex justify-between items-center">
                    <span className="text-[10px] font-pixel text-cozy-brown/40 uppercase tracking-widest">Giocatore</span>
                    <span className="text-sm font-bold text-cozy-lillaDark bg-cozy-lillaLight/40 px-3 py-1 rounded-full">{char.player?.name || "Eroe"}</span>
                 </div>
              </div>
            </div>
          ))}
        </div>

        {selectedChar && (
            <div className="fixed inset-0 z-[200] bg-white/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 overflow-hidden" onClick={() => setSelectedChar(null)}>
                <div className="jrpg-box border-none bg-white w-full max-w-6xl h-auto max-h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-[0_30px_100px_rgba(149,117,205,0.25)] animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setSelectedChar(null)} className="absolute top-6 right-6 z-50 bg-cozy-lillaDark text-white p-4 rounded-full hover:scale-110 transition-transform shadow-lg"><X size={28} /></button>

                    <div className="w-full md:w-5/12 h-[300px] md:h-auto relative bg-cozy-lillaLight shrink-0">
                        {selectedChar.image_url ? <img src={selectedChar.image_url} className="w-full h-full object-cover object-top" /> : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cozy-lillaMid to-cozy-lillaDark"><User size={160} className="text-white opacity-40" /></div>}
                        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-white via-transparent to-transparent"></div>
                        <div className="absolute bottom-10 left-10 z-10">
                            <h2 className="text-4xl md:text-5xl font-extrabold text-[#2D1B15] mb-3 drop-shadow-sm">{selectedChar.name}</h2>
                            <div className="font-pixel text-[12px] text-white bg-cozy-lillaDark px-4 py-2 rounded-full inline-block shadow-lg uppercase tracking-widest">{selectedChar.race} • {selectedChar.class}</div>
                        </div>
                    </div>

                    <div className="w-full md:w-7/12 p-8 md:p-14 flex flex-col overflow-y-auto bg-[#FFFBF7]">
                        
                        {/* Sezione Caratteristiche Fisiche */}
                        <div className="mb-10">
                             <h3 className="font-pixel text-[10px] text-cozy-lillaDark uppercase mb-4 flex items-center gap-3 tracking-widest">
                                <VenetianMask size={20} className="text-cozy-lillaDark" /> Tratti Distintivi
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                {[
                                    { label: 'Genere', val: selectedChar.gender },
                                    { label: 'Pelle', val: selectedChar.skin },
                                    { label: 'Capelli', val: selectedChar.hair },
                                    { label: 'Occhi', val: selectedChar.eyes },
                                ].map((trait, i) => (
                                    <div key={i} className="bg-white/60 p-4 rounded-2xl border border-cozy-lillaLight text-center">
                                        <p className="text-[8px] font-pixel text-cozy-brown/40 uppercase mb-1 tracking-tighter">{trait.label}</p>
                                        <p className="font-bold text-[#2D1B15]">{trait.val || "--"}</p>
                                    </div>
                                ))}
                            </div>
                            {selectedChar.distinguishing_marks && (
                                <div className="bg-cozy-lillaLight/20 p-5 rounded-3xl border-2 border-dotted border-cozy-lillaLight">
                                    <p className="text-[8px] font-pixel text-cozy-lillaDark uppercase mb-2">Segni Particolari</p>
                                    <p className="text-cozy-brown font-medium italic">"{selectedChar.distinguishing_marks}"</p>
                                </div>
                            )}
                        </div>

                        <div className="mb-10">
                            <h3 className="font-pixel text-[10px] text-cozy-lillaDark uppercase mb-6 flex items-center gap-3 tracking-widest">
                                <AlignLeft size={20} className="text-cozy-lillaDark" /> La leggenda dell'eroe
                            </h3>
                            <div className="bg-white p-8 md:p-10 rounded-[40px] border-2 border-cozy-lillaLight shadow-sm">
                                <p className="text-[#2D1B15] leading-loose text-lg md:text-xl italic font-medium whitespace-pre-line">
                                    "{selectedChar.description || "Un eroe silenzioso che non ha ancora svelato i segreti del suo passato. Ogni passo in questo regno scriverà un nuovo pezzo della sua storia..."}"
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                             {[
                                { label: 'FORZA', val: selectedChar.str, icon: <Sword size={14}/>, color: 'text-cozy-lillaDark' },
                                { label: 'DESTR.', val: selectedChar.dex, icon: <Zap size={14}/>, color: 'text-cozy-lillaMid' },
                                { label: 'COST.', val: selectedChar.con, icon: <Activity size={14}/>, color: 'text-green-500' },
                                { label: 'INTEL.', val: selectedChar.int, icon: <Type size={14}/>, color: 'text-blue-500' },
                                { label: 'SAGGE.', val: selectedChar.wis, icon: <Eye size={14}/>, color: 'text-purple-500' },
                                { label: 'CARIS.', val: selectedChar.cha, icon: <Star size={14}/>, color: 'text-cozy-lillaDark' }
                             ].map((s, i) => (
                                <div key={i} className="bg-white p-6 rounded-[32px] border-2 border-cozy-lillaLight shadow-sm flex flex-col items-center transform transition-transform hover:scale-105">
                                    <span className="font-pixel text-[8px] text-gray-400 mb-3 flex items-center gap-2 uppercase tracking-tighter">
                                        <span className={s.color}>{s.icon}</span> {s.label}
                                    </span>
                                    <span className="text-4xl font-extrabold text-[#2D1B15]">{s.val || "--"}</span>
                                    <span className={`text-sm font-bold bg-cozy-lillaLight/50 px-4 py-1.5 rounded-full mt-3 ${s.color}`}>
                                        {s.val ? `${getModifier(s.val)}` : '--'}
                                    </span>
                                </div>
                             ))}
                        </div>
                        
                        {isDm && (
                            <div className="mt-12 flex gap-4">
                                <button onClick={() => handleEditClick(selectedChar)} className="flex-1 bg-cozy-lillaDark text-white font-bold py-5 rounded-full flex items-center justify-center gap-3 shadow-xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 transition-all">
                                    <Edit size={22}/> Modifica Scheda Eroe
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default CharacterSheet;