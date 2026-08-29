'use client';

import dynamic from 'next/dynamic';
import { Route } from '@/types';

const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] rounded-2xl bg-slate-800/50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading map...</p>
      </div>
    </div>
  ),
});

interface RouteMapProps {
  routes: Route[];
  selectedRoute: string | null;
  source?: string;
  destination?: string;
  isNavigating?: boolean;
}

export default function RouteMap({ routes, selectedRoute, source, destination, isNavigating }: RouteMapProps) {
  return (
    <div className={`w-full transition-all duration-500 rounded-2xl overflow-hidden border border-slate-700/40 shadow-xl shadow-black/20 ${isNavigating ? 'h-[650px]' : 'h-[500px]'}`}>
      <MapInner routes={routes} selectedRoute={selectedRoute} source={source} destination={destination} isNavigating={isNavigating} />
    </div>
  );
}
