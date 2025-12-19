import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { PlayerDB } from '../types';
import { X, User, Save, CheckCircle, AlertTriangle } from 'lucide-react';

interface UsernameChangeModalProps {
    onClose: () => void;
    player: PlayerDB;
    onUpdate: (newName: string) => void;
}

const UsernameChangeModal: React.FC<UsernameChangeModalProps> = ({ onClose, player, onUpdate }) => {
    const [newName, setNewName] = useState(player.name);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!newName.trim()) {
            setError("Il nome non può essere vuoto.");
            setLoading(false);
            return;
        }

        try {
            const { error: updateError } = await supabase
                .from('player')
                .update({ name: newName })
                .eq('id', player.id);

            if (updateError) throw updateError;

            setSuccess("Username aggiornato con successo!");
            onUpdate(newName);
            
            // Chiudi dopo 1.5 secondi
            setTimeout(() => {
                onClose();
            }, 1500);

        } catch (err: any) {
            setError(err.message || "Errore durante l'aggiornamento.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[250] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="bg-netflix-dark w-full max-w-md rounded-xl border border-neutral-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                
                {/* Header */}
                <div className="p-5 border-b border-neutral-800 flex justify-between items-center bg-neutral-900">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <User className="text-lilla-500" /> Cambio Username
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="bg-red-900/30 border border-red-500/50 text-red-200 p-3 rounded mb-4 text-sm flex items-start gap-2">
                            <AlertTriangle size={16} className="shrink-0 mt-0.5" /> <span>{error}</span>
                        </div>
                    )}
                    
                    {success && (
                        <div className="bg-green-900/30 border border-green-500/50 text-green-200 p-3 rounded mb-4 text-sm flex items-center gap-2">
                            <CheckCircle size={16} /> <span>{success}</span>
                        </div>
                    )}

                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nome Visualizzato</label>
                            <input 
                                type="text" 
                                required 
                                className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none font-bold"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="Il tuo nome..."
                            />
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading || !!success}
                            className="w-full mt-4 bg-lilla-600 hover:bg-lilla-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-lilla-900/50"
                        >
                            {loading ? 'Aggiornamento...' : 'Salva Modifiche'} <Save size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UsernameChangeModal;