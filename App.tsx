import React, { useState, useEffect, useRef } from 'react';
import { Reservation } from './types';
import { LiveManager } from './services/liveManager';
import { Mic, MicOff, PhoneCall, Users, Calendar, Clock, Phone, UtensilsCrossed, Activity } from 'lucide-react';

const Header = () => (
  <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-50">
    <div className="max-w-7xl mx-auto flex justify-between items-center">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-amber-600 rounded-lg">
          <UtensilsCrossed className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">РЕСТОРАНТ КИБЕЛА</h1>
          <p className="text-xs text-amber-500 font-medium uppercase tracking-wider">AI Рецепционист</p>
        </div>
      </div>
      <div className="hidden md:flex items-center space-x-2 text-slate-400 text-sm">
        <Activity className="w-4 h-4" />
        <span>Системата е активна</span>
      </div>
    </div>
  </header>
);

const ReservationCard: React.FC<{ reservation: Reservation }> = ({ reservation }) => (
  <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 shadow-sm hover:border-amber-500/50 transition-colors group animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="text-lg font-semibold text-white group-hover:text-amber-400 transition-colors">
          {reservation.customerName}
        </h3>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-500/10 text-green-400 mt-1 border border-green-500/20">
          Потвърдена
        </span>
      </div>
      <div className="p-2 bg-slate-700 rounded-full text-slate-400">
        <Users className="w-5 h-5" />
      </div>
    </div>
    
    <div className="space-y-3 text-sm text-slate-400">
      <div className="flex items-center space-x-3">
        <Calendar className="w-4 h-4 text-slate-500" />
        <span className="text-slate-300">{reservation.date}</span>
      </div>
      <div className="flex items-center space-x-3">
        <Clock className="w-4 h-4 text-slate-500" />
        <span className="text-slate-300">{reservation.time}</span>
      </div>
      <div className="flex items-center space-x-3">
        <Users className="w-4 h-4 text-slate-500" />
        <span className="text-slate-300">{reservation.guests} гости</span>
      </div>
      <div className="flex items-center space-x-3">
        <Phone className="w-4 h-4 text-slate-500" />
        <span className="text-slate-300">{reservation.phone}</span>
      </div>
    </div>
  </div>
);

const Visualizer = ({ volume, active }: { volume: number, active: boolean }) => {
  const bars = 5;
  return (
    <div className="flex items-center justify-center space-x-1 h-12">
      {[...Array(bars)].map((_, i) => {
        // Create a symmetric wave effect
        const height = active ? Math.max(6, Math.min(48, volume * (i % 2 === 0 ? 1.5 : 0.8) * 0.8)) : 4;
        return (
          <div
            key={i}
            className="w-2 bg-amber-500 rounded-full transition-all duration-100 ease-out"
            style={{ height: `${height}px`, opacity: active ? 1 : 0.3 }}
          />
        );
      })}
    </div>
  );
};

export default function App() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [volume, setVolume] = useState(0);
  
  const liveManagerRef = useRef<LiveManager | null>(null);

  useEffect(() => {
    return () => {
      if (liveManagerRef.current) {
        liveManagerRef.current.disconnect();
      }
    };
  }, []);

  const handleConnect = async () => {
    if (status === 'connected' || status === 'connecting') {
      liveManagerRef.current?.disconnect();
      return;
    }

    liveManagerRef.current = new LiveManager({
      onStatusChange: setStatus,
      onVolumeChange: setVolume,
      onReservationCreated: (data) => {
        console.log("Adding reservation to state:", data);
        const newReservation: Reservation = {
          id: Math.random().toString(36).substr(2, 9),
          ...data,
          status: 'confirmed',
          createdAt: Date.now()
        };
        setReservations(prev => [newReservation, ...prev]);
      }
    });

    await liveManagerRef.current.connect();
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Voice Agent Interface */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[500px] shadow-2xl relative overflow-hidden">
            
            {/* Background decoration */}
            <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />

            <div className="relative z-10 text-center space-y-8">
              <div className="relative inline-block">
                <div className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-700 ${
                  status === 'connected' 
                    ? 'bg-amber-500/10 shadow-[0_0_80px_-20px_rgba(245,158,11,0.4)] ring-2 ring-amber-500/50' 
                    : 'bg-slate-800 ring-2 ring-slate-700'
                }`}>
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${
                     status === 'connected' ? 'bg-gradient-to-tr from-amber-500 to-amber-700' : 'bg-slate-700'
                  }`}>
                    {status === 'connected' ? (
                      <Visualizer volume={volume} active={true} />
                    ) : (
                      <PhoneCall className="w-12 h-12 text-slate-500" />
                    )}
                  </div>
                </div>
                
                {status === 'connected' && (
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-red-500 text-xs text-white font-bold px-3 py-1 rounded-full border-4 border-slate-900 shadow-sm flex items-center gap-1">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    НА ЖИВО
                  </div>
                )}
              </div>

              <div>
                <h2 className="text-3xl font-bold text-white mb-3">
                  {status === 'connected' ? 'Разговаряте с Кибела' : 'Гласов Асистент'}
                </h2>
                <p className="text-slate-400 text-lg leading-relaxed max-w-xs mx-auto">
                  {status === 'connected' 
                    ? 'Асистентът слуша. Говорете свободно за да направите резервация.' 
                    : 'Натиснете бутона по-долу, за да се свържете с ресторанта.'}
                </p>
              </div>

              <button
                onClick={handleConnect}
                disabled={status === 'connecting'}
                className={`
                  relative px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95
                  flex items-center justify-center space-x-3 w-full max-w-xs mx-auto
                  ${status === 'connected' 
                    ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-900/30' 
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-lg shadow-amber-900/20'}
                  ${status === 'connecting' ? 'opacity-80 cursor-wait' : ''}
                `}
              >
                {status === 'connecting' ? (
                  <div className="w-6 h-6 border-3 border-slate-900 border-t-transparent rounded-full animate-spin" />
                ) : status === 'connected' ? (
                  <>
                    <MicOff className="w-5 h-5" />
                    <span>Затвори</span>
                  </>
                ) : (
                  <>
                    <Phone className="w-5 h-5" />
                    <span>Свържи се</span>
                  </>
                )}
              </button>

              {status === 'error' && (
                <div className="text-red-400 bg-red-950/30 px-4 py-3 rounded-xl text-sm border border-red-900/50 mt-4">
                  Грешка при свързване. Моля, проверете микрофона си.
                </div>
              )}
            </div>
          </div>
          
          <div className="mt-6 bg-slate-900 rounded-xl p-6 border border-slate-800">
            <h3 className="text-slate-300 font-semibold mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-500" />
              Статус на системата
            </h3>
            <div className="space-y-2 text-sm text-slate-500">
              <div className="flex justify-between">
                <span>Връзка:</span>
                <span className={status === 'connected' ? 'text-green-400' : 'text-slate-500'}>
                  {status === 'connected' ? 'Активна' : 'В очакване'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Режим:</span>
                <span>Гласово разпознаване (Български)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dashboard */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex justify-between items-end border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">Резервации</h2>
              <p className="text-slate-400">Списък с приетите резервации от асистента</p>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
              <span className="text-slate-400 text-sm">Общо: </span>
              <span className="text-white font-bold text-lg ml-1">{reservations.length}</span>
            </div>
          </div>

          <div className="h-[600px] overflow-y-auto pr-2 -mr-2">
            {reservations.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-slate-500" />
                </div>
                <h3 className="text-xl font-medium text-slate-300 mb-2">Няма налични резервации</h3>
                <p className="text-slate-500 max-w-sm">
                  Стартирайте гласовия асистент отляво и направете пробно обаждане, за да създадете резервация.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reservations.map(res => (
                  <ReservationCard key={res.id} reservation={res} />
                ))}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}