import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Star, X, Clock, Calendar as CalendarIcon, Save, PlusCircle, Trash2, AlertTriangle, Sparkles, Heart } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface CalendarWidgetProps {
  onEventChange?: () => void;
}

interface CalendarEvent {
    id: number;
    date: string;
    title: string;
    time: string;
    location: string;
    type: 'session' | 'holiday';
}

const CalendarWidget: React.FC<CalendarWidgetProps> = ({ onEventChange }) => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(today);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [eventId, setEventId] = useState<number | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');

  useEffect(() => { fetchEvents(); }, [currentDate]); 

  const fetchEvents = async () => {
      const { data } = await supabase.from('calendar_events').select('*').order('date', { ascending: true });
      if (data) setEvents(data);
  };

  const handleDayClick = (day: number) => {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const fullDate = `${year}-${month}-${dayStr}`;
    setSelectedDate(fullDate);
    const existing = events.find(e => e.date === fullDate);
    setEventId(existing?.id || null);
    setEventTitle(existing?.title || '');
    setEventTime(existing?.time || '21:00');
    setEventLocation(existing?.location || 'Marconi 29');
    setShowModal(true);
  };

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; 

  // Confronto basato su stringhe YYYY-MM-DD per evitare problemi di fuso orario
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  const nextEvent = events
    .filter(e => e.date >= todayStr)
    .sort((a,b) => a.date.localeCompare(b.date))[0];

  return (
    <div className="jrpg-box p-8 bg-white/80">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-pixel text-[10px] text-cozy-lillaDark capitalize tracking-wider">
          {currentDate.toLocaleString('it-IT', { month: 'long' })} {currentDate.getFullYear()}
        </h3>
        <div className="flex space-x-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-2 bg-cozy-lillaLight/40 text-cozy-lillaDark rounded-full hover:bg-cozy-lillaLight transition"><ChevronLeft size={16} /></button>
          <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-2 bg-cozy-lillaLight/40 text-cozy-lillaDark rounded-full hover:bg-cozy-lillaLight transition"><ChevronRight size={16} /></button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-2 mb-4 text-center text-[10px] text-cozy-lilla/60 font-pixel uppercase">
        {['Lu','Ma','Me','Gi','Ve','Sa','Do'].map(d => <div key={d}>{d}</div>)}
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: startOffset }).map((_, i) => <div key={i} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasEvent = events.some(e => e.date === dateKey);
          const isToday = todayStr === dateKey;
          return (
            <div key={day} onClick={() => handleDayClick(day)} className={`h-10 w-10 flex items-center justify-center rounded-full cursor-pointer transition-all border-2 text-sm font-bold ${hasEvent ? 'bg-cozy-lillaDark border-indigo-400 text-white shadow-md' : isToday ? 'bg-cozy-butter border-cozy-peach text-cozy-peach' : 'hover:bg-cozy-cream border-transparent text-gray-400'}`}>
              {day}
            </div>
          );
        })}
      </div>
      
      {nextEvent && (
         <div className="mt-8 pt-6 border-t-4 border-dotted border-cozy-lillaLight/30">
             <div className="text-[10px] font-pixel text-cozy-lillaDark uppercase mb-3 flex items-center gap-2">
               <Sparkles size={14} fill="currentColor" /> Prossimo Raduno
             </div>
             <div className="bg-cozy-lillaLight/20 p-4 rounded-2xl border-2 border-cozy-lillaLight/40 flex items-center justify-between group cursor-pointer hover:bg-cozy-lillaLight/30" onClick={() => handleDayClick(new Date(nextEvent.date).getDate())}>
                 <div>
                    <div className="font-bold text-gray-700 text-sm mb-1">{nextEvent.title}</div>
                    <div className="text-[10px] text-cozy-lillaDark font-bold flex items-center gap-2 uppercase tracking-tighter">
                      <span><CalendarIcon size={12} /> {new Date(nextEvent.date).toLocaleDateString('it-IT')}</span>
                    </div>
                 </div>
                 <div className="bg-white p-2 rounded-full text-cozy-lillaMid shadow-md group-hover:rotate-12 transition-transform"><Star size={18} fill="currentColor" /></div>
             </div>
         </div>
      )}

      {showModal && createPortal(
          <div className="fixed inset-0 z-[150] bg-white/80 backdrop-blur-md flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
              <div className="jrpg-box w-full max-w-sm p-6 bg-white animate-in zoom-in-95" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-pixel text-[10px] text-cozy-lillaDark flex items-center gap-2 uppercase tracking-widest"><Heart size={16} fill="currentColor" /> Diario Evento</h3>
                    <button onClick={() => setShowModal(false)} className="bg-cozy-lillaLight/40 p-1 rounded-full"><X size={20} /></button>
                  </div>
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const payload = { date: selectedDate, title: eventTitle || 'Nuova Avventura', time: eventTime, location: eventLocation, type: 'session' };
                    if (eventId) await supabase.from('calendar_events').update(payload).eq('id', eventId);
                    else await supabase.from('calendar_events').insert(payload);
                    fetchEvents(); if (onEventChange) onEventChange(); setShowModal(false);
                  }} className="space-y-4">
                      <div className="bg-cozy-cream rounded-2xl p-4 text-center border-2 border-cozy-lillaLight/30"><span className="text-xl font-bold text-[#5D4037]">{new Date(selectedDate).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>
                      <div><label className="text-[10px] font-pixel text-gray-400 uppercase mb-1 block">Titolo</label><input type="text" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-xl p-3 focus:border-cozy-lilla outline-none" value={eventTitle} onChange={e => setEventTitle(e.target.value)} /></div>
                      <div className="grid grid-cols-2 gap-3">
                        <div><label className="text-[10px] font-pixel text-gray-400 uppercase mb-1 block">Orario</label><input type="time" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-xl p-3 focus:border-cozy-lilla outline-none" value={eventTime} onChange={e => setEventTime(e.target.value)} /></div>
                        <div><label className="text-[10px] font-pixel text-gray-400 uppercase mb-1 block">Mappa</label><input type="text" className="w-full bg-cozy-cream border-2 border-cozy-lillaLight/30 rounded-xl p-3 focus:border-cozy-lilla outline-none" value={eventLocation} onChange={e => setEventLocation(e.target.value)} /></div>
                      </div>
                      <div className="pt-4 flex gap-3">
                          {eventId && <button type="button" onClick={() => setShowDeleteConfirm(true)} className="bg-red-50 text-red-400 p-3 rounded-xl border-2 border-red-100 hover:bg-red-100"><Trash2 size={20} /></button>}
                          <button type="submit" className="flex-1 bg-cozy-lillaDark text-white font-bold py-3 rounded-xl shadow-lg shadow-cozy-lilla/30 border-b-4 border-indigo-700 active:border-b-0 active:translate-y-1">Salva Record</button>
                      </div>
                  </form>
              </div>
          </div>, document.body
      )}
      
      {showDeleteConfirm && createPortal(<div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-white/90 backdrop-blur-xl" onClick={() => setShowDeleteConfirm(false)}><div className="jrpg-box w-full max-w-xs p-8 text-center bg-white" onClick={e => e.stopPropagation()}><AlertTriangle size={48} className="mx-auto text-cozy-lillaDark mb-4" /><h3 className="font-pixel text-[10px] text-cozy-lillaDark mb-6">Bruciare il Record?</h3><div className="flex flex-col gap-3"><button onClick={async () => { if(eventId) await supabase.from('calendar_events').delete().eq('id', eventId); fetchEvents(); setShowDeleteConfirm(false); setShowModal(false); if(onEventChange) onEventChange(); }} className="bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-red-500/30">Sì, Brucia</button><button onClick={() => setShowDeleteConfirm(false)} className="text-gray-400 font-bold py-2">Annulla</button></div></div></div>, document.body)}
    </div>
  );
};
export default CalendarWidget;