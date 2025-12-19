import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { X, Lock, KeyRound, ShieldCheck, AlertTriangle, CheckCircle, ArrowRight, Save } from 'lucide-react';

interface PasswordChangeModalProps {
    onClose: () => void;
    userEmail?: string;
}

const PasswordChangeModal: React.FC<PasswordChangeModalProps> = ({ onClose, userEmail }) => {
    const [step, setStep] = useState<1 | 2>(1); // 1: Verify, 2: Update
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Step 1 Data
    const [verifyEmail, setVerifyEmail] = useState(userEmail || '');
    const [currentPassword, setCurrentPassword] = useState('');

    // Step 2 Data
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Tentativo di login per verificare le credenziali
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: verifyEmail,
                password: currentPassword,
            });

            if (signInError) throw new Error("Credenziali non valide. Impossibile procedere.");

            // Se successo, passa allo step 2
            setStep(2);
        } catch (err: any) {
            setError(err.message || "Errore durante la verifica.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (newPassword !== confirmPassword) {
            setError("Le nuove password non coincidono.");
            setLoading(false);
            return;
        }

        if (newPassword.length < 6) {
            setError("La password deve essere di almeno 6 caratteri.");
            setLoading(false);
            return;
        }

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (updateError) throw updateError;

            setSuccess("Password aggiornata con successo!");
            
            // Chiudi dopo 2 secondi
            setTimeout(() => {
                onClose();
            }, 2000);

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
                        <ShieldCheck className="text-lilla-500" /> Sicurezza Account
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

                    {step === 1 ? (
                        <form onSubmit={handleVerify} className="space-y-4">
                            <p className="text-sm text-gray-400 mb-4">
                                Per la tua sicurezza, inserisci le tue credenziali attuali prima di modificare la password.
                            </p>
                            
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Email Account</label>
                                <input 
                                    type="email" 
                                    required 
                                    className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none"
                                    value={verifyEmail}
                                    onChange={(e) => setVerifyEmail(e.target.value)}
                                    placeholder="La tua email..."
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Vecchia Password</label>
                                <input 
                                    type="password" 
                                    required 
                                    className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="••••••••"
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full mt-4 bg-neutral-700 hover:bg-neutral-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
                            >
                                {loading ? 'Verifica...' : 'Verifica Identità'} <ArrowRight size={18} />
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleUpdate} className="space-y-4 animate-in slide-in-from-right duration-300">
                             <div className="bg-lilla-900/20 border border-lilla-500/20 p-3 rounded mb-4 flex items-center gap-2 text-lilla-300 text-sm">
                                <CheckCircle size={16} /> Identità verificata. Imposta la nuova chiave.
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Nuova Password</label>
                                <input 
                                    type="password" 
                                    required 
                                    minLength={6}
                                    className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Nuova password sicura..."
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Conferma Password</label>
                                <input 
                                    type="password" 
                                    required 
                                    minLength={6}
                                    className="w-full bg-black border border-neutral-700 rounded p-3 text-white focus:border-lilla-500 outline-none"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Ripeti password..."
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading || !!success}
                                className="w-full mt-4 bg-lilla-600 hover:bg-lilla-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-lg shadow-lilla-900/50"
                            >
                                {loading ? 'Aggiornamento...' : 'Salva Nuova Password'} <Save size={18} />
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PasswordChangeModal;