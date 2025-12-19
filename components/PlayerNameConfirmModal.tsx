import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { PlayerDB } from '../types';
import { Save, User, CheckCircle } from 'lucide-react';

interface PlayerNameConfirmModalProps {
    player: PlayerDB;
    onComplete: (newName: string) => void;
}

const PlayerNameConfirmModal: React.FC<PlayerNameConfirmModalProps> = ({ player, onComplete }) => {
    const [name, setName] = useState(player.name);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('player')
                .update({ 
                    name: name,
                    onboarded: true 
                })
                .eq('id', player.id);

            if (error) throw error;
            onComplete(name);
        } catch (err) {
            console.error("Error updating profile:", err);
            alert("Errore salvataggio profilo.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-[300] bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
             <div className="bg-neutral-900 w-full max-w-md p-8 rounded-xl border border-lilla-500/30 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in duration-300">
                <h2 className="text-2xl font-bold text-white mb-4 text-center">Benvenuto nell'Avventura!</h2>
                <p className="text-gray-400 text-center mb-6 text-sm">
                    Il Dungeon Master ti ha registrato come <strong className="text-white">"{player.name}"</strong>.<br/>
                    Vuoi confermare questo nome o cambiarlo?
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase mb-1 flex items-center gap-2">
                             <User size={14}/> Nome Giocatore
                        </label>
                        <input 
                            type="text" 
                            className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none text-lg font-bold"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-lilla-600 hover:bg-lilla-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-lilla-900/40"
                    >
                        {loading ? 'Salvataggio...' : 'Conferma e Inizia'} <CheckCircle size={18}/>
                    </button>
                </form>
             </div>
        </div>
    )
}

export default PlayerNameConfirmModal;