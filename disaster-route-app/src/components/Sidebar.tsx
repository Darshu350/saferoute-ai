'use client';

import { useState } from 'react';
import { cities } from '@/lib/graph';
import { RouteRequest } from '@/types';
import { MapPin, Clock, Car, Shield, ChevronDown, Users, Calendar, Search } from 'lucide-react';

interface SidebarProps {
  onFindRoute: (request: RouteRequest) => void;
  isLoading: boolean;
}

const vehicleOptions = [
  { value: 'car', label: 'Car', icon: '🚗' },
  { value: 'truck', label: 'Truck', icon: '🚛' },
  { value: 'bus', label: 'Bus', icon: '🚌' },
  { value: 'two-wheeler', label: 'Two-Wheeler', icon: '🏍️' },
  { value: 'emergency', label: 'Emergency', icon: '🚑' },
];

const disasterTypes = ['flood', 'landslide', 'fire', 'earthquake'];

export default function Sidebar({ onFindRoute, isLoading }: SidebarProps) {
  const [source, setSource] = useState('chikkamagaluru');
  const [destination, setDestination] = useState('mangaluru');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [hour, setHour] = useState(new Date().getHours());
  const [vehicleType, setVehicleType] = useState('car');
  const [riskTolerance, setRiskTolerance] = useState(0.5);
  const [disasterFilter, setDisasterFilter] = useState<string[]>([...disasterTypes]);
  const [passengers, setPassengers] = useState(2);

  const toleranceLabel = riskTolerance < 0.33 ? 'Conservative' : riskTolerance < 0.66 ? 'Balanced' : 'Aggressive';
  const toleranceColor = riskTolerance < 0.33 ? 'text-emerald-400' : riskTolerance < 0.66 ? 'text-amber-400' : 'text-red-400';

  const toggleDisaster = (type: string) => {
    setDisasterFilter(prev =>
      prev.includes(type) ? prev.filter(d => d !== type) : [...prev, type]
    );
  };

  const handleSubmit = () => {
    if (source === destination) return;
    onFindRoute({ source, destination, month, hour, vehicleType, riskTolerance, disasterFilter });
  };

  return (
    <aside className="w-80 min-h-screen bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50 flex flex-col overflow-y-auto shrink-0">
      {/* Logo */}
      <div className="p-5 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              DisasterRoute
            </h1>
            <p className="text-[10px] text-slate-500 tracking-wider uppercase">Navigator</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-5">
        {/* Route Selection */}
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" /> Route
          </h3>
          <div className="space-y-2.5">
            <div className="relative">
              <label className="text-[11px] text-slate-500 mb-1 block">From</label>
              <div className="relative">
                <select
                  value={source}
                  onChange={e => setSource(e.target.value)}
                  className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2.5 text-sm text-slate-200 appearance-none focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all cursor-pointer"
                >
                  {cities.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <div className="flex justify-center">
              <button
                onClick={() => { const tmp = source; setSource(destination); setDestination(tmp); }}
                className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/50 flex items-center justify-center hover:border-emerald-500/50 hover:bg-slate-700 transition-all group cursor-pointer"
                title="Swap"
              >
                <svg className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>
            </div>

            <div className="relative">
              <label className="text-[11px] text-slate-500 mb-1 block">To</label>
              <div className="relative">
                <select
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2.5 text-sm text-slate-200 appearance-none focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all cursor-pointer"
                >
                  {cities.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
              </div>
            </div>
            {source === destination && (
              <p className="text-[10px] text-amber-400/70 mt-1 text-center">Source and destination must be different</p>
            )}
          </div>
        </section>

        {/* Travel Details */}
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5" /> Travel Details
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-500 mb-1 block">Month</label>
              <div className="relative">
                <select
                  value={month}
                  onChange={e => setMonth(Number(e.target.value))}
                  className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 appearance-none focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                >
                  {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => (
                    <option key={i} value={i + 1}>{m}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> Hour</label>
              <div className="relative">
                <select
                  value={hour}
                  onChange={e => setHour(Number(e.target.value))}
                  className="w-full bg-slate-800/60 border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 appearance-none focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
              </div>
            </div>
          </div>
        </section>

        {/* Vehicle */}
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Car className="w-3.5 h-3.5" /> Vehicle
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {vehicleOptions.map(v => (
              <button
                key={v.value}
                onClick={() => setVehicleType(v.value)}
                className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs transition-all cursor-pointer ${
                  vehicleType === v.value
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                    : 'bg-slate-800/40 border-slate-700/30 text-slate-400 hover:border-slate-600'
                }`}
              >
                <span className="text-base">{v.icon}</span>
                <span className="text-[10px]">{v.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-2.5">
            <label className="text-[11px] text-slate-500 mb-1 flex items-center gap-1"><Users className="w-3 h-3" /> Passengers</label>
            <div className="flex items-center gap-2">
              <button onClick={() => setPassengers(Math.max(1, passengers - 1))} className="w-7 h-7 rounded-lg bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white hover:border-slate-600 transition-all text-sm cursor-pointer">−</button>
              <span className="text-sm text-slate-200 w-6 text-center">{passengers}</span>
              <button onClick={() => setPassengers(Math.min(50, passengers + 1))} className="w-7 h-7 rounded-lg bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white hover:border-slate-600 transition-all text-sm cursor-pointer">+</button>
            </div>
          </div>
        </section>

        {/* Risk Settings */}
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" /> Risk Settings
          </h3>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] text-slate-500">Risk Tolerance</label>
              <span className={`text-[11px] font-medium ${toleranceColor}`}>{toleranceLabel}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={riskTolerance}
              onChange={e => setRiskTolerance(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-emerald-500/30 bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500"
            />
          </div>
          <div className="mt-3">
            <label className="text-[11px] text-slate-500 mb-2 block">Disaster Filter</label>
            <div className="grid grid-cols-2 gap-1.5">
              {disasterTypes.map(type => {
                const icons: Record<string, string> = { flood: '🌊', landslide: '⛰️', fire: '🔥', earthquake: '🫨' };
                const active = disasterFilter.includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => toggleDisaster(type)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs capitalize transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-800/30 border-slate-700/30 text-slate-500 hover:border-slate-600'
                    }`}
                  >
                    <span>{icons[type]}</span>
                    {type}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Find Route Button */}
      <div className="p-4 border-t border-slate-700/50">
        <button
          onClick={handleSubmit}
          disabled={isLoading || source === destination}
          className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
              Calculating...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Find Safe Route
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
