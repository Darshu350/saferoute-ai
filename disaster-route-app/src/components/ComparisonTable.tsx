'use client';

import { Route } from '@/types';
import { motion } from 'framer-motion';
import { Shield, Zap, Scale, AlertTriangle, CheckCircle } from 'lucide-react';

interface ComparisonTableProps {
  routes: Route[];
}

function getRiskBadge(risk: number) {
  if (risk <= 3) return { label: 'Low', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
  if (risk <= 5) return { label: 'Medium', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
  if (risk <= 7) return { label: 'High', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' };
  return { label: 'Critical', color: 'bg-red-500/10 text-red-400 border-red-500/20' };
}

const typeIcons = {
  safest: Shield,
  fastest: Zap,
  balanced: Scale,
};

export default function ComparisonTable({ routes }: ComparisonTableProps) {
  if (routes.length === 0) return null;

  const bestSafety = Math.min(...routes.map(r => r.avgRisk));
  const bestSpeed = Math.min(...routes.map(r => r.estimatedTime));
  const bestDistance = Math.min(...routes.map(r => r.totalDistance));

  const metrics = [
    { label: 'Distance', key: 'totalDistance' as const, unit: 'km', best: bestDistance },
    { label: 'Est. Time', key: 'estimatedTime' as const, unit: 'min', best: bestSpeed, format: (v: number) => `${Math.floor(v/60)}h ${v%60}m` },
    { label: 'Avg Risk', key: 'avgRisk' as const, unit: '/10', best: bestSafety },
    { label: 'Max Risk', key: 'maxRisk' as const, unit: '/10', best: null },
    { label: 'Segments', key: 'segments' as const, unit: '', best: null },
    { label: 'Warnings', key: 'warningCount' as const, unit: '', best: null },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
        <Scale className="w-4 h-4 text-indigo-400" />
        Route Comparison
      </h3>
      <div className="overflow-hidden rounded-xl border border-slate-700/40 bg-slate-800/30">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/40">
              <th className="text-left text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">Metric</th>
              {routes.map(route => {
                const Icon = typeIcons[route.type];
                return (
                  <th key={route.id} className="text-center p-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" style={{ color: route.color }} />
                      <span className="text-xs font-medium text-slate-300 capitalize">{route.type}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric, idx) => (
              <tr key={metric.label} className={idx < metrics.length - 1 ? 'border-b border-slate-700/20' : ''}>
                <td className="p-3 text-xs text-slate-400">{metric.label}</td>
                {routes.map(route => {
                  let value: number;
                  if (metric.key === 'segments') {
                    value = route.segments.length;
                  } else {
                    value = route[metric.key] as number;
                  }
                  const isBest = metric.best !== null && value === metric.best;
                  const displayValue = metric.format ? metric.format(value) : `${value}${metric.unit}`;

                  return (
                    <td key={route.id} className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className={`text-sm ${isBest ? 'text-emerald-400 font-semibold' : 'text-slate-300'}`}>
                          {displayValue}
                        </span>
                        {isBest && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                        {metric.key === 'warningCount' && value > 0 && (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                        )}
                      </div>
                      {(metric.key === 'avgRisk' || metric.key === 'maxRisk') && (
                        <span className={`inline-block mt-1 text-[10px] px-1.5 py-0.5 rounded-full border ${getRiskBadge(value).color}`}>
                          {getRiskBadge(value).label}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
