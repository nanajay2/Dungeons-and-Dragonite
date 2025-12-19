import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../services/supabaseClient';
import { Session, PlayerDB } from '../types';
import { Plus, Hash, Sparkles, X, Save, Image as ImageIcon, PlayCircle, AlertTriangle, Trash2, RefreshCw, Calendar as CalendarIcon, ArrowLeft, UploadCloud, Loader, Heart, Edit } from 'lucide-react';
import { generateSessionSummary } from '../services/geminiService';

const FANTASY_IMAGES = [
  'https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=1200',
  'https://images.unsplash.com/photo-1610263956272-b825227d81e4?q=80&w=1200',
  'https://images.unsplash.com/photo-1535581652167-3d6b98e72750?q=80&w=1200',
];

interface SessionsManagerProps {
    currentPlayer?: PlayerDB | null;
    onBack?: () => void;
}

const SessionsManager: React.FC<SessionsManagerProps> = ({ currentPlayer, onBack }) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  
  const [isSaving, setIsSaving] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEpNum, setNewEpNum] = useState<number | ''>(1);
  const [rawNotes, setRawNotes] = useState('');
  const [previewImage, setPreviewImage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isDm = currentPlayer?.is_player === false;

  useEffect(() => { fetchSessions(); }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('session').select('*').order('episode_number', { ascending: false });
      if (error) throw error;
      if (data) {
        const formatted = data.map((s: any) => ({
            id: s.id, title: s.title, description: s.description, date: s.date,
            episodeNumber: s.episode_number, imageUrl: s.image_url || FANTASY_IMAGES[0]
        }));
        setSessions(formatted);
        if (formatted.length > 0 && !editingId) setNewEpNum(formatted[0].episodeNumber + 1);
      }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert("Solo immagini.");
    setIsUploading(true);
    try {
        const fileExt = file.name.split('.').pop();
        const fileName = `session_${Date.now()}.${fileExt}`;
        const filePath = `sessions/${fileName}`;
        const { error } = await supabase.storage.from('campaign-images').upload(filePath, file);
        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('campaign-images').getPublicUrl(filePath);
        setPreviewImage(publicUrl);
    } catch (err: any) { alert("Errore caricamento: " + err.message); } finally { setIsUploading(false); }
  };

  const handleAiGenerate = async () => {
    if (!rawNotes) return;
    setIsAiGenerating(true);
    try {
        const result = await generateSessionSummary(rawNotes);
        setNewTitle(result.title);
        setNewDesc(result.description);
    } catch (e) { alert("Errore AI."); } finally { setIsAiGenerating(false); }
  };

  const handleEditClick = (s: Session) => {
      setEditingId(s.id);
      setNewTitle(s.title);
      setNewDesc(s.description);
      setNewDate(s.date);
      setNewEpNum(s.episodeNumber);
      setPreviewImage(s.imageUrl || '');
      setSelectedSession(null);
      setShowAddModal(true);
  };

  const handleDelete = async (id: string | number) => {
      if (!window.confirm("Sei sicuro di voler cancellare questo capitolo dalla storia? Questa azione è irreversibile.")) return;
      try {
          const { error } = await supabase.from('session').delete().eq('id', id);
          if (error) throw error;
          setSelectedSession(null);
          await fetchSessions();
      } catch (err: any) {
          alert("Errore durante l'eliminazione: " + err.message);
      }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
        const payload = {
            title: newTitle, description: newDesc, date: newDate,
            episode_number: Number(newEpNum), image_url: previewImage || FANTASY_IMAGES[0]
        };
        
        let error;
        if (editingId) {
            error = (await supabase.from('session').update(payload).eq('id', editingId)).error;
        } else {
            error = (await supabase.from('session').insert(payload)).error;
        }
        
        if (error) throw error;
        setShowAddModal(false);
        resetForm();
        await fetchSessions(); 
    } catch (err: any) { alert(err.message); } finally { setIsSaving(false); }
  };

  const resetForm = () => {
      setEditingId(null);
      setNewTitle('');
      setNewDesc('');
      setRawNotes('');
      setPreviewImage('');
      setNewDate(new Date().toISOString().split('T')[0]);
      if (sessions.length > 0) setNewEpNum(sessions[0].episodeNumber + 1);
      else setNewEpNum(1);
  };

  if (loading) return <div className="text-cozy-lilla animate-pulse mt-10 text-center font-pixel text-[10px]">Consultando gli Archivi del Regno...</div>;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
              {onBack && <button onClick={onBack} className="bg-white/80 p-3 rounded-full text-cozy-lillaDark border-2 border-cozy-lillaLight hover:scale-110 transition-transform shadow-lg"><ArrowLeft size={20} /></button>}
              <h2 className="text-3xl font-bold text-[#5D4037] flex items-center gap-3">
                <Heart className="text-cozy-lilla fill-cozy-lilla" />
                Il Diario delle Avventure
              </h2>
          </div>
          {isDm && (
              <button 
                onClick={() => { resetForm(); setShowAddModal(true); }}
                className="bg-cozy-lillaDark text-white font-bold py-4 px-8 rounded-full flex items-center gap-2 transition-all shadow-xl shadow-cozy-lilla/30 border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1 hover:scale-105"
              >
                  <Plus size={24} /> <span>Nuovo Capitolo</span>
              </button>
          )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {!isDm && sessions.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white/40 border-4 border-dotted border-cozy-lilla rounded-[40px]">
                <Sparkles size={48} className="mx-auto text-cozy-lillaMid mb-4 opacity-50" />
                <p className="text-xl font-bold text-cozy-brown">Nessun capitolo scritto finora...</p>
                <p className="text-gray-500">Il bardo sta ancora affilando la piuma.</p>
            </div>
        )}
        
        {sessions.map((s) => (
            <div key={s.id} onClick={() => setSelectedSession(s)} className="group relative h-72 rounded-[32px] overflow-hidden jrpg-box border-none transform hover:scale-[1.03] cursor-pointer transition-all shadow-xl shadow-cozy-lilla/10">
                <img src={s.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" alt={s.title}/>
                <div className="absolute inset-0 bg-gradient-to-t from-cozy-lillaDark/90 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 p-6 w-full">
                    <div className="text-[8px] font-pixel text-cozy-lillaLight mb-2 uppercase tracking-tighter">Ep. {s.episodeNumber} • {new Date(s.date).toLocaleDateString('it-IT')}</div>
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-2 leading-tight">{s.title}</h3>
                </div>
            </div>
        ))}
      </div>

      {selectedSession && (
        <div className="fixed inset-0 z-[120] bg-white/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setSelectedSession(null)}>
            <div className="relative w-full max-w-5xl h-auto min-h-[500px] jrpg-box border-none bg-white flex flex-col md:flex-row overflow-hidden animate-in zoom-in-95 shadow-[0_30px_100px_rgba(149,117,205,0.2)]" onClick={e => e.stopPropagation()}>
                <button onClick={() => setSelectedSession(null)} className="absolute top-6 right-6 z-50 bg-cozy-lillaDark text-white p-3 rounded-full hover:scale-110 transition-transform shadow-lg"><X size={24} /></button>
                <div className="md:w-5/12 relative min-h-[300px] bg-cozy-lillaLight">
                    <img src={selectedSession.imageUrl} className="absolute inset-0 w-full h-full object-cover" alt={selectedSession.title}/>
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-transparent to-transparent"></div>
                </div>
                <div className="md:w-7/12 p-8 md:p-12 flex flex-col justify-center bg-[#FFFBF7]">
                    <div className="text-cozy-lillaDark font-pixel text-[10px] mb-4 uppercase tracking-widest">Episodio {selectedSession.episodeNumber} • {new Date(selectedSession.date).toLocaleDateString('it-IT', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    <h2 className="text-3xl md:text-5xl font-extrabold text-[#5D4037] mb-6 leading-tight">{selectedSession.title}</h2>
                    <div className="text-gray-600 leading-relaxed mb-8 max-h-[350px] overflow-y-auto pr-2 italic text-lg whitespace-pre-line">"{selectedSession.description}"</div>
                    
                    {isDm && (
                        <div className="mt-auto pt-8 border-t-2 border-dotted border-cozy-lillaLight flex gap-4">
                            <button 
                                onClick={() => handleEditClick(selectedSession)}
                                className="flex-1 bg-cozy-lillaLight/40 text-cozy-lillaDark font-bold py-4 rounded-full flex items-center justify-center gap-2 border-2 border-cozy-lillaLight hover:bg-cozy-lillaLight transition-all"
                            >
                                <Edit size={20} /> Modifica Capitolo
                            </button>
                            <button 
                                onClick={() => handleDelete(selectedSession.id)}
                                className="bg-red-50 text-red-500 font-bold px-6 py-4 rounded-full flex items-center justify-center gap-2 border-2 border-red-100 hover:bg-red-100 transition-all"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      {showAddModal && isDm && (
         <div className="fixed inset-0 z-[150] bg-white/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
            <div className="jrpg-box border-none bg-white w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl animate-in zoom-in-95 overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b-4 border-dotted border-cozy-lillaLight flex justify-between items-center bg-cozy-lillaLight/20">
                    <h3 className="text-xl font-bold text-cozy-lillaDark flex items-center gap-2">
                        <Sparkles size={20} className="text-cozy-lillaDark" fill="currentColor" /> 
                        {editingId ? 'Ritocca il Capitolo' : 'Nuovo Capitolo del Diario'}
                    </h3>
                    <button onClick={() => setShowAddModal(false)} className="bg-white/80 p-1 rounded-full shadow-md"><X/></button>
                </div>
                <div className="p-8 overflow-y-auto space-y-6 bg-[#FFFBF7]">
                    <div className="bg-cozy-lillaLight/30 border-2 border-cozy-lillaLight p-5 rounded-3xl">
                        <label className="text-[10px] font-pixel text-cozy-lillaDark uppercase mb-3 flex items-center gap-2 tracking-widest">Appunti del Maestro</label>
                        <textarea className="w-full bg-white/60 border-2 border-cozy-lillaLight/40 rounded-2xl p-4 text-sm text-gray-700 min-h-[100px] outline-none focus:border-cozy-lillaDark shadow-inner" placeholder="Cosa è successo oggi? Solo appunti grezzi..." value={rawNotes} onChange={e => setRawNotes(e.target.value)}/>
                        <button onClick={handleAiGenerate} disabled={isAiGenerating || !rawNotes} className="mt-4 ml-auto block text-xs bg-cozy-lillaDark text-white px-5 py-2 rounded-full font-bold shadow-md hover:scale-105 transition-transform flex items-center gap-2">
                            {isAiGenerating ? <Loader size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            {isAiGenerating ? 'Evocando la storia...' : 'Usa Magia AI'}
                        </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-[10px] font-pixel text-gray-400 uppercase block mb-1">Episodio</label><input type="number" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-2xl p-3 outline-none focus:border-cozy-lillaMid" value={newEpNum} onChange={e => setNewEpNum(e.target.value ? parseInt(e.target.value) : '')}/></div>
                        <div><label className="text-[10px] font-pixel text-gray-400 uppercase block mb-1">Data</label><input type="date" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-2xl p-3 outline-none focus:border-cozy-lillaMid" value={newDate} onChange={e => setNewDate(e.target.value)}/></div>
                    </div>
                    <div><label className="text-[10px] font-pixel text-gray-400 uppercase block mb-1">Titolo</label><input type="text" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-2xl p-4 text-lg font-bold outline-none focus:border-cozy-lillaMid shadow-inner" value={newTitle} onChange={e => setNewTitle(e.target.value)}/></div>
                    <div><label className="text-[10px] font-pixel text-gray-400 uppercase block mb-1">Trama Narrativa</label><textarea className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-2xl p-4 h-32 outline-none focus:border-cozy-lillaMid shadow-inner resize-none" value={newDesc} onChange={e => setNewDesc(e.target.value)}/></div>
                    
                    <div>
                        <label className="text-[10px] font-pixel text-gray-400 uppercase mb-2 flex items-center gap-2">Copertina del Capitolo</label>
                        <div onClick={() => fileInputRef.current?.click()} className="w-full h-40 border-4 border-dotted border-cozy-lillaLight rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-cozy-lillaLight/20 transition-all overflow-hidden bg-cozy-cream">
                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={e => e.target.files && handleFileUpload(e.target.files[0])}/>
                            {isUploading ? <Loader size={32} className="animate-spin text-cozy-lillaDark" /> : previewImage ? <img src={previewImage} className="w-full h-full object-cover" alt="Preview"/> : <div className="text-center text-gray-400"><UploadCloud size={32} className="mx-auto mb-2"/><p className="text-[8px] font-pixel uppercase tracking-widest">Trascina Copertina</p></div>}
                        </div>
                    </div>
                </div>
                <div className="p-8 border-t-4 border-dotted border-cozy-lillaLight bg-cozy-lillaLight/10 flex justify-end">
                    <button 
                        onClick={() => handleSave()} 
                        disabled={isSaving} 
                        className="bg-cozy-lillaDark text-white hover:bg-indigo-600 px-10 py-4 rounded-full font-bold shadow-xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-1 flex items-center gap-2 text-lg transition-all"
                    >
                        {isSaving ? 'Invocazione...' : (editingId ? 'Aggiorna Cronache' : 'Pubblica il Capitolo')} 
                        <Save size={20}/>
                    </button>
                </div>
            </div>
         </div>
      )}
    </div>
  );
};
export default SessionsManager;