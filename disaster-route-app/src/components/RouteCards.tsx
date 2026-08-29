'use client';

import { Route } from '@/types';
import { motion } from 'framer-motion';
import { Shield, Zap, Scale, MapPin, Clock, AlertTriangle, ChevronRight, Navigation } from 'lucide-react';

interface RouteCardsProps {
  routes: Route[];
  selectedRoute: string | null;
  onSelectRoute: (id: string) => void;
  onStartNavigation?: () => void;
}

const typeIcons = {
  safest: Shield,
  fastest: Zap,
  balanced: Scale,
} as const;

const typeBadgeColors = {
  safest: 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30 text-emerald-400',
  fastest: 'from-amber-500/20 to-amber-600/20 border-amber-500/30 text-amber-400',
  balanced: 'from-indigo-500/20 to-indigo-600/20 border-indigo-500/30 text-indigo-400',
};

const typeGlowColors = {
  safest: 'shadow-emerald-500/20 hover:shadow-emerald-500/30',
  fastest: 'shadow-amber-500/20 hover:shadow-amber-500/30',
  balanced: 'shadow-indigo-500/20 hover:shadow-indigo-500/30',
};

const typeRingColors = {
  safest: 'ring-emerald-500/50',
  fastest: 'ring-amber-500/50',
  balanced: 'ring-indigo-500/50',
};

function getRiskColor(risk: number): string {
  if (risk <= 3) return 'text-emerald-400';
  if (risk <= 5) return 'text-amber-400';
  if (risk <= 7) return 'text-orange-400';
  return 'text-red-400';
}

function getRiskBg(risk: number): string {
  if (risk <= 3) return 'bg-emerald-500/10';
  if (risk <= 5) return 'bg-amber-500/10';
  if (risk <= 7) return 'bg-orange-500/10';
  return 'bg-red-500/10';
}

function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return `${h}h ${m}m`;
}

export default function RouteCards({ routes, selectedRoute, onSelectRoute, onStartNavigation }: RouteCardsProps) {
  if (routes.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {routes.map((route, index) => {
        const Icon = typeIcons[route.type as keyof typeof typeIcons];
        const isSelected = selectedRoute === route.id;

        return (
          <motion.div
            key={route.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div
              onClick={() => onSelectRoute(route.id)}
              className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer group flex flex-col h-full ${
                isSelected
                  ? `bg-slate-800/80 border-transparent ring-2 ${typeRingColors[route.type as keyof typeof typeRingColors]} shadow-xl ${typeGlowColors[route.type as keyof typeof typeGlowColors]}`
                  : `bg-slate-800/40 border-slate-700/40 shadow-lg ${typeGlowColors[route.type as keyof typeof typeGlowColors]} hover:bg-slate-800/60 hover:border-slate-600/50`
              }`}
            >
              {/* Badge */}
              <div className="flex items-center justify-between mb-4">
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border bg-gradient-to-r text-xs font-medium ${typeBadgeColors[route.type as keyof typeof typeBadgeColors]}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {route.type.charAt(0).toUpperCase() + route.type.slice(1)}
                </div>
                <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'text-slate-300 rotate-90' : 'text-slate-600 group-hover:text-slate-400'}`} />
              </div>

              {/* Main stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-lg font-bold text-slate-100">{route.totalDistance} <span className="text-xs text-slate-500 font-normal">km</span></p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <div>
                    <p className="text-lg font-bold text-slate-100">{formatTime(route.estimatedTime)}</p>
                  </div>
                </div>
              </div>

              {/* Risk stats */}
              <div className="grid grid-cols-2 gap-2 mt-auto">
                <div className={`rounded-xl p-2.5 ${getRiskBg(route.avgRisk)}`}>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Avg Risk</p>
                  <p className={`text-xl font-bold ${getRiskColor(route.avgRisk)}`}>
                    {route.avgRisk}<span className="text-xs font-normal text-slate-500">/10</span>
                  </p>
                </div>
                <div className={`rounded-xl p-2.5 ${getRiskBg(route.maxRisk)}`}>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Max Risk</p>
                  <p className={`text-xl font-bold ${getRiskColor(route.maxRisk)}`}>
                    {route.maxRisk}<span className="text-xs font-normal text-slate-500">/10</span>
                  </p>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-3 pt-3 border-t border-slate-700/30 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">{route.segments.length} segments</span>
                {route.warningCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
                    <AlertTriangle className="w-3 h-3" />
                    {route.warningCount} warning{route.warningCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {isSelected && onStartNavigation && (
                <button
                  onClick={(e) => { e.stopPropagation(); onStartNavigation(); }}
                  className="w-full mt-4 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 cursor-pointer"
                >
                  <Navigation className="w-4 h-4" /> Start Navigation
                </button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
