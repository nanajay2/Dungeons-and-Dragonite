import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../services/supabaseClient';
import { MapItem, PlayerDB } from '../types';
import { Plus, X, Map as MapIcon, Trash2, Maximize2, Save, Image as ImageIcon, ArrowLeft, UploadCloud, Loader, Eye, EyeOff, Edit, Sparkles, Heart } from 'lucide-react';

interface MapsManagerProps {
    currentPlayer: PlayerDB | null;
    onBack?: () => void;
}

const DEFAULT_MAP_PLACEHOLDER = 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2674&auto=format&fit=crop';

const MapsManager: React.FC<MapsManagerProps> = ({ currentPlayer, onBack }) => {
    const [maps, setMaps] = useState<MapItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMap, setSelectedMap] = useState<MapItem | null>(null);
    const [showAddModal, setShowAddModal] = useState(false);
    
    const [editingId, setEditingId] = useState<number | null>(null);
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newImageUrl, setNewImageUrl] = useState('');
    const [newIsPublic, setNewIsPublic] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const isDm = currentPlayer?.is_player === false;

    useEffect(() => {
        fetchMaps();
    }, [currentPlayer]);

    const fetchMaps = async () => {
        try {
            setLoading(true);
            let query = supabase.from('maps').select('*').order('created_at', { ascending: false });
            if (!isDm) query = query.eq('is_public', true);
            const { data, error } = await query;
            if (error && error.code !== '42P01') console.error("Errore fetch maps:", error.message);
            else if (data) setMaps(data as MapItem[]);
        } catch (err: any) {
            console.error("Errore generico maps:", err.message || err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (file: File) => {
        if (!file) return;
        setIsUploading(true);
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `map_${Date.now()}.${fileExt}`;
            const filePath = `maps/${fileName}`;
            const { error: uploadError } = await supabase.storage.from('campaign-images').upload(filePath, file);
            if (uploadError) throw uploadError;
            const { data: { publicUrl } } = supabase.storage.from('campaign-images').getPublicUrl(filePath);
            setNewImageUrl(publicUrl);
        } catch (error: any) {
            alert("Errore caricamento: " + (error.message || error));
        } finally {
            setIsUploading(false);
            setIsDragging(false);
        }
    };

    const handleEditClick = (map: MapItem) => {
        setEditingId(map.id);
        setNewTitle(map.title);
        setNewDesc(map.description || '');
        setNewImageUrl(map.image_url);
        setNewIsPublic(map.is_public);
        setSelectedMap(null);
        setShowAddModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isDm) return;
        setIsSaving(true);
        try {
            const payload = { title: newTitle, description: newDesc || null, image_url: newImageUrl || DEFAULT_MAP_PLACEHOLDER, is_public: newIsPublic };
            let error;
            if (editingId) error = (await supabase.from('maps').update(payload).eq('id', editingId)).error;
            else error = (await supabase.from('maps').insert(payload)).error;
            if (error) throw error;
            setShowAddModal(false);
            await fetchMaps();
        } catch (err: any) {
            alert("Errore salvataggio mappa: " + err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const toggleVisibility = async (e: React.MouseEvent, map: MapItem) => {
        e.stopPropagation();
        if (!isDm) return;
        try {
            const newStatus = !map.is_public;
            setMaps(prev => prev.map(m => m.id === map.id ? { ...m, is_public: newStatus } : m));
            if (selectedMap?.id === map.id) setSelectedMap(prev => prev ? { ...prev, is_public: newStatus } : null);
            await supabase.from('maps').update({ is_public: newStatus }).eq('id', map.id);
        } catch (err: any) {
            fetchMaps();
        }
    };

    const handleDelete = async (id: number) => {
        if (!isDm) return;
        if (!window.confirm("Bruciare questa pergamena?")) return;
        try {
            await supabase.from('maps').delete().eq('id', id);
            if (selectedMap?.id === id) setSelectedMap(null);
            await fetchMaps();
        } catch (err: any) { alert(err.message); }
    };

    useEffect(() => {
        if(!showAddModal) {
            setNewTitle(''); setNewDesc(''); setNewImageUrl(''); setNewIsPublic(false); setEditingId(null);
        }
    }, [showAddModal]);

    if (loading) return <div className="text-center py-20 animate-pulse text-cozy-lillaDark font-pixel text-[10px]">Consultando le pergamene...</div>;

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
                        <MapIcon className="text-cozy-lillaMid" size={32} />
                        <span>Cartografia del Regno</span>
                    </h2>
                </div>
                
                {isDm && (
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className="bg-cozy-lillaDark text-white font-bold py-4 px-8 rounded-full flex items-center gap-2 transition-all shadow-xl shadow-cozy-lilla/30 border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1 hover:scale-105"
                    >
                        <Plus size={24} /> <span>Aggiungi Mappa</span>
                    </button>
                )}
            </div>

            {maps.length === 0 ? (
                <div className="text-center py-20 bg-white/40 border-4 border-dotted border-cozy-lilla rounded-[40px]">
                    <MapIcon size={64} className="mx-auto text-cozy-lillaMid mb-4 opacity-50" />
                    <p className="text-xl font-bold text-cozy-brown mb-2">Il mondo è ancora inesplorato.</p>
                    {isDm && <p className="text-gray-500">Dungeon Master, tocca a te rivelare i confini del Regno!</p>}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {maps.map((map) => (
                        <div 
                            key={map.id} 
                            onClick={() => setSelectedMap(map)}
                            className="group relative aspect-[16/10] bg-white rounded-[40px] overflow-hidden cursor-pointer border-4 border-white transition-all shadow-xl hover:shadow-2xl hover:shadow-cozy-lilla/30 transform hover:scale-[1.02]"
                        >
                            <img src={map.image_url} alt={map.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-cozy-lillaDark/80 via-transparent to-transparent"></div>
                            
                            {isDm && (
                                <button
                                    onClick={(e) => toggleVisibility(e, map)}
                                    className={`absolute top-6 right-6 p-3 rounded-full backdrop-blur-md transition-all z-20 border-2 ${map.is_public ? 'bg-white/80 text-cozy-lillaDark border-white' : 'bg-red-500 text-white border-red-300'}`}
                                >
                                    {map.is_public ? <Eye size={18} /> : <EyeOff size={18} />}
                                </button>
                            )}

                            <div className="absolute bottom-0 left-0 p-8 w-full">
                                <div className="flex items-center gap-2 mb-2">
                                    {!map.is_public && isDm && <span className="bg-red-500 text-white text-[8px] font-pixel px-2 py-1 rounded uppercase tracking-widest shadow-sm">Privata</span>}
                                    <h3 className="text-2xl font-bold text-white truncate drop-shadow-md">{map.title}</h3>
                                </div>
                                <p className="text-sm text-white/80 line-clamp-1 italic font-medium">
                                    {map.description || "Nessuna nota dello scriba"}
                                </p>
                            </div>

                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-sm p-5 rounded-full text-white shadow-2xl">
                                <Maximize2 size={32} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedMap && (
                <div className="fixed inset-0 z-[200] bg-white/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8 overflow-hidden" onClick={() => setSelectedMap(null)}>
                    <div className="jrpg-box border-none bg-white w-full max-w-6xl h-auto max-h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-[0_30px_100px_rgba(149,117,205,0.25)] animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setSelectedMap(null)} className="absolute top-6 right-6 z-50 bg-cozy-lillaDark text-white p-4 rounded-full hover:scale-110 transition-transform shadow-lg"><X size={28} /></button>

                        <div className="w-full md:w-8/12 bg-cozy-cream relative flex items-center justify-center overflow-hidden min-h-[300px]">
                            <img src={selectedMap.image_url} alt={selectedMap.title} className="w-full h-full object-contain" />
                        </div>

                        <div className="w-full md:w-4/12 p-8 md:p-12 flex flex-col overflow-y-auto bg-[#FFFBF7]">
                            <div className="mb-8">
                                <div className="font-pixel text-[10px] text-cozy-lillaDark uppercase mb-4 tracking-widest flex items-center gap-2">
                                    <Sparkles size={16} fill="currentColor" /> Documento Cartografico
                                </div>
                                <h2 className="text-3xl md:text-4xl font-extrabold text-[#2D1B15] mb-6 leading-tight border-b-4 border-dotted border-cozy-lillaLight pb-6">{selectedMap.title}</h2>
                                <div className="bg-white p-6 md:p-8 rounded-[32px] border-2 border-cozy-lillaLight shadow-sm">
                                    <p className="text-[#2D1B15] leading-relaxed text-lg italic font-medium whitespace-pre-line">
                                        "{selectedMap.description || "Inesplorato o troppo pericoloso per essere descritto. Le leggende dicono che qui il destino si compie tra ombre e magia..."}"
                                    </p>
                                </div>
                            </div>
                            
                            {isDm && (
                                <div className="mt-auto space-y-4 pt-8">
                                    <div className="grid grid-cols-2 gap-3">
                                         <button 
                                            onClick={(e) => toggleVisibility(e, selectedMap)}
                                            className={`flex items-center justify-center gap-2 py-4 rounded-full font-bold text-sm border-2 transition-all ${selectedMap.is_public ? 'bg-white text-cozy-lillaDark border-cozy-lillaLight' : 'bg-red-50 text-red-500 border-red-200'}`}
                                        >
                                            {selectedMap.is_public ? <EyeOff size={18} /> : <Eye size={18} />}
                                            {selectedMap.is_public ? 'Nascondi' : 'Rivela'}
                                        </button>
                                        <button onClick={() => handleEditClick(selectedMap)} className="flex items-center justify-center gap-2 bg-cozy-lillaLight/40 text-cozy-lillaDark hover:bg-cozy-lillaLight py-4 rounded-full font-bold text-sm border-2 border-cozy-lillaLight transition-all">
                                            <Edit size={18} /> Modifica
                                        </button>
                                    </div>
                                    <button onClick={() => handleDelete(selectedMap.id)} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-400 py-4 rounded-full font-bold text-sm border-2 border-red-100 hover:bg-red-100 transition-all">
                                        <Trash2 size={18} /> Brucia Mappa
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showAddModal && isDm && (
                <div className="fixed inset-0 z-[250] bg-white/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
                    <div className="jrpg-box border-none bg-white w-full max-w-2xl flex flex-col max-h-[90vh] shadow-2xl animate-in zoom-in-95 overflow-hidden" onClick={e => e.stopPropagation()}>
                        <div className="p-8 border-b-4 border-dotted border-cozy-lillaLight flex justify-between items-center bg-cozy-lillaLight/20">
                            <h3 className="text-2xl font-bold text-cozy-brown flex items-center gap-3">
                                <Sparkles size={24} className="text-cozy-lillaDark" fill="currentColor" />
                                {editingId ? 'Ritocca la Pergamena' : 'Nuova Mappa'}
                            </h3>
                            <button onClick={() => setShowAddModal(false)} className="bg-white p-2 rounded-full shadow-md"><X size={24} /></button>
                        </div>
                        
                        <form onSubmit={handleSave} className="p-8 space-y-8 overflow-y-auto">
                            <div>
                                <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Titolo della Regione</label>
                                <input required className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-5 text-cozy-brown font-bold focus:border-cozy-lillaMid outline-none shadow-inner text-xl" placeholder="La Costa della Spada" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                            </div>
                            
                            <div onClick={() => setNewIsPublic(!newIsPublic)} className={`flex items-center justify-between p-6 rounded-[32px] border-2 cursor-pointer transition-all ${newIsPublic ? 'bg-cozy-lillaLight/30 border-cozy-lillaDark/40' : 'bg-white border-cozy-lillaLight'}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-4 rounded-full shadow-md ${newIsPublic ? 'bg-cozy-lillaDark text-white' : 'bg-gray-100 text-gray-400'}`}>
                                        {newIsPublic ? <Eye size={24} /> : <EyeOff size={24} />}
                                    </div>
                                    <div>
                                        <div className={`text-lg font-bold ${newIsPublic ? 'text-cozy-lillaDark' : 'text-gray-400'}`}>
                                            {newIsPublic ? 'Visibile ai Giocatori' : 'Nascosta (Solo DM)'}
                                        </div>
                                        <div className="text-xs text-gray-500">Tutti potranno consultare questa mappa.</div>
                                    </div>
                                </div>
                                <div className={`w-14 h-8 rounded-full p-1 transition-all ${newIsPublic ? 'bg-cozy-lillaDark' : 'bg-gray-200'}`}>
                                    <div className={`w-6 h-6 bg-white rounded-full shadow-lg transition-transform ${newIsPublic ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-3 block tracking-widest">Pergamena</label>
                                <div onClick={() => fileInputRef.current?.click()} className={`w-full h-48 border-4 border-dotted rounded-[40px] flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden bg-cozy-cream ${isDragging ? 'border-cozy-lillaDark bg-cozy-lillaLight/30 scale-105' : 'border-cozy-lillaLight hover:bg-cozy-lillaLight/20'}`}>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files && handleFileUpload(e.target.files[0])}/>
                                    {isUploading ? <Loader size={48} className="animate-spin text-cozy-lillaDark" /> : newImageUrl ? <img src={newImageUrl} alt="Preview" className="w-full h-full object-cover" /> : <div className="text-center text-gray-400"><UploadCloud size={48} className="mx-auto mb-3" /><p className="font-bold">Trascina la mappa qui</p><p className="text-xs">o clicca per srotolare i tuoi archivi</p></div>}
                                </div>
                                <input type="url" className="mt-4 w-full bg-white border-2 border-cozy-lillaLight rounded-2xl p-4 text-sm outline-none focus:border-cozy-lillaDark" placeholder="Oppure incolla URL magico..." value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} />
                            </div>

                            <div>
                                <label className="text-[10px] font-pixel text-cozy-brown/60 uppercase mb-2 block tracking-widest">Note dello Scriba (Opzionale)</label>
                                <textarea className="w-full bg-cozy-cream border-2 border-cozy-lillaLight rounded-3xl p-6 text-cozy-brown font-medium focus:border-cozy-lillaMid outline-none shadow-inner h-32 resize-none" placeholder="Dettagli geografici, segreti antichi..." value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                            </div>

                            <button type="submit" disabled={isSaving} className="w-full bg-cozy-lillaDark text-white font-bold py-5 rounded-full shadow-2xl border-b-4 border-indigo-700 flex items-center justify-center gap-3 active:border-b-0 active:translate-y-1 transition-all hover:scale-105 text-xl">
                                {isSaving ? 'Invocazione in corso...' : (editingId ? 'Aggiorna Mappa' : 'Sigilla Pergamena')} <Save size={24} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MapsManager;