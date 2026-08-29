'use client';

import { motion } from 'framer-motion';
import { HistoricalEvent } from '@/types';
import { History, Mountain, Droplets, Flame, Activity } from 'lucide-react';

interface HistoricalEventsViewProps {
  events: HistoricalEvent[];
}

const typeIcons = {
  flood: { icon: Droplets, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  landslide: { icon: Mountain, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  fire: { icon: Flame, color: 'text-red-400', bg: 'bg-red-500/10' },
  earthquake: { icon: Activity, color: 'text-purple-400', bg: 'bg-purple-500/10' },
};

export default function HistoricalEventsView({ events }: HistoricalEventsViewProps) {
  if (!events || events.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
        <History className="w-5 h-5 text-indigo-400" />
        Historical Disasters on this Route
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {events.map((event, idx) => {
          const style = typeIcons[event.type] || typeIcons.flood;
          const Icon = style.icon;
          
          return (
            <motion.div
              key={`${event.name}-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="p-4 rounded-2xl border border-slate-700/40 bg-slate-800/30 hover:bg-slate-800/50 transition-all relative overflow-hidden group"
            >
              <div className={`absolute top-0 right-0 w-16 h-16 blur-2xl rounded-full ${style.bg} opacity-0 group-hover:opacity-100 transition-opacity`} />
              
              <div className="flex items-start gap-3 relative z-10">
                <div className={`p-2.5 rounded-xl ${style.bg} shrink-0`}>
                  <Icon className={`w-5 h-5 ${style.color}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-slate-200">{event.name}</h4>
                    <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-[10px] text-slate-300 font-medium border border-slate-600/50">
                      {event.year}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {event.desc}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
