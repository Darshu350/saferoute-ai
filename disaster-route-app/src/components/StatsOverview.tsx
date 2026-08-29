'use client';

import { motion } from 'framer-motion';
import { districtRisks } from '@/lib/graph';
import { Droplets, Mountain, Flame, Activity, BarChart3 } from 'lucide-react';

const statCards = [
  { label: 'Flood Zones', value: 6, icon: Droplets, color: 'from-blue-500 to-cyan-500', shadow: 'shadow-blue-500/20' },
  { label: 'Landslide Zones', value: 5, icon: Mountain, color: 'from-amber-500 to-orange-500', shadow: 'shadow-amber-500/20' },
  { label: 'Fire Zones', value: 5, icon: Flame, color: 'from-red-500 to-pink-500', shadow: 'shadow-red-500/20' },
  { label: 'Earthquake Zones', value: 2, icon: Activity, color: 'from-purple-500 to-violet-500', shadow: 'shadow-purple-500/20' },
];

function getRiskColor(level: string) {
  switch (level) {
    case 'High': return 'text-red-400 bg-red-500/10 border-red-500/20';
    case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    case 'Low': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  }
}

export default function StatsOverview() {
  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={`relative overflow-hidden rounded-2xl bg-slate-800/50 border border-slate-700/40 p-5 shadow-lg ${stat.shadow}`}
            >
              <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-[60px]`} />
              <Icon className="w-5 h-5 text-slate-400 mb-3" />
              <p className="text-3xl font-bold text-white mb-1">{stat.value}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-[10px] text-slate-600 mt-1">Districts monitored</p>
            </motion.div>
          );
        })}
      </div>

      {/* District Risk Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-cyan-400" />
          District Risk Assessment
        </h3>
        <div className="overflow-hidden rounded-xl border border-slate-700/40 bg-slate-800/30">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700/40 bg-slate-800/50">
                <th className="text-left text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">District</th>
                <th className="text-center text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">
                  <Droplets className="w-3 h-3 inline mr-1" />Flood
                </th>
                <th className="text-center text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">
                  <Mountain className="w-3 h-3 inline mr-1" />Landslide
                </th>
                <th className="text-center text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">
                  <Flame className="w-3 h-3 inline mr-1" />Fire
                </th>
                <th className="text-center text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">
                  <Activity className="w-3 h-3 inline mr-1" />Earthquake
                </th>
                <th className="text-center text-xs text-slate-500 font-medium p-3 uppercase tracking-wider">Overall</th>
              </tr>
            </thead>
            <tbody>
              {districtRisks.map((dr, idx) => (
                <tr key={dr.district} className={idx < districtRisks.length - 1 ? 'border-b border-slate-700/20' : ''}>
                  <td className="p-3 text-slate-300 font-medium text-xs">{dr.district}</td>
                  {(['flood', 'landslide', 'fire', 'earthquake', 'overall'] as const).map(key => (
                    <td key={key} className="p-3 text-center">
                      <span className={`inline-block text-[11px] px-2 py-0.5 rounded-full border font-medium ${getRiskColor(dr[key])}`}>
                        {dr[key]}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
