'use client';

import { motion } from 'framer-motion';
import { EmergencyService } from '@/types';
import { Phone, Navigation, Hospital, Shield, Flame, MapPin } from 'lucide-react';

interface EmergencyServicesListProps {
  services: (EmergencyService & { distance_km: number })[];
}

const typeIcons = {
  hospital: { icon: Hospital, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
  rescue: { icon: Shield, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
  fire_station: { icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  police: { icon: Shield, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
};

export default function EmergencyServicesList({ services }: EmergencyServicesListProps) {
  if (!services || services.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
        <Hospital className="w-5 h-5 text-rose-400" />
        Nearby Emergency Services
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service, idx) => {
          const style = typeIcons[service.type] || typeIcons.hospital;
          const Icon = style.icon;
          
          return (
            <motion.div
              key={`${service.name}-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className={`p-4 rounded-2xl border bg-slate-800/40 backdrop-blur-sm hover:bg-slate-800/60 transition-all ${style.border}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${style.bg}`}>
                    <Icon className={`w-5 h-5 ${style.color}`} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200">{service.name}</h4>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <MapPin className="w-3 h-3" />
                        {service.distance_km} km away
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Phone className="w-3 h-3" />
                        {service.phone}
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  className={`p-2 rounded-lg border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors`}
                  title="Navigate"
                >
                  <Navigation className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
