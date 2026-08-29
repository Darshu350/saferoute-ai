'use client';

import { Route } from '@/types';
import { getCityById } from '@/lib/graph';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Droplets, Mountain, Flame, Activity, Navigation } from 'lucide-react';

interface SegmentDetailsProps {
  route: Route;
}

function getRiskBar(value: number) {
  const width = (value / 10) * 100;
  let color = 'bg-emerald-500';
  if (value > 3) color = 'bg-amber-500';
  if (value > 5) color = 'bg-orange-500';
  if (value > 7) color = 'bg-red-500';
  return { width, color };
}

export default function SegmentDetails({ route }: SegmentDetailsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.8 }}
    >
      <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
        <Navigation className="w-4 h-4" style={{ color: route.color }} />
        Segment Details — <span className="capitalize">{route.type}</span> Route
      </h3>
      <div className="space-y-2">
        {route.segments.map((seg, idx) => {
          const fromCity = getCityById(seg.road.from);
          const toCity = getCityById(seg.road.to);
          const isReverse = seg.direction === 'reverse';
          const startName = isReverse ? toCity?.name : fromCity?.name;
          const endName = isReverse ? fromCity?.name : toCity?.name;
          const isHighRisk = seg.compositeRisk > 5;

          return (
            <div
              key={idx}
              className={`rounded-xl border p-4 transition-all ${
                isHighRisk
                  ? 'bg-red-500/5 border-red-500/20'
                  : 'bg-slate-800/30 border-slate-700/30'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-slate-700/50 flex items-center justify-center text-[10px] font-bold text-slate-400">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm text-slate-200 font-medium">{startName} → {endName}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{seg.road.roadType} road · {seg.road.distance} km · {seg.road.speedLimit} km/h</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {isHighRisk ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                  )}
                  <span className={`text-sm font-bold ${isHighRisk ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {seg.compositeRisk}/10
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: 'flood' as const, icon: Droplets, label: 'Flood', color: 'text-blue-400' },
                  { key: 'landslide' as const, icon: Mountain, label: 'Landslide', color: 'text-amber-400' },
                  { key: 'fire' as const, icon: Flame, label: 'Fire', color: 'text-red-400' },
                  { key: 'earthquake' as const, icon: Activity, label: 'Quake', color: 'text-purple-400' },
                ].map(({ key, icon: Icon, label, color }) => {
                  const val = seg.adjustedRisk[key];
                  const bar = getRiskBar(val);
                  return (
                    <div key={key} className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Icon className={`w-3 h-3 ${color}`} />
                        <span className="text-[10px] text-slate-500">{label}</span>
                      </div>
                      <div className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${bar.color} transition-all`} style={{ width: `${bar.width}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-0.5 block">{val}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
