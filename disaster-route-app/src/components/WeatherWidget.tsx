'use client';

import { motion } from 'framer-motion';
import { WeatherInfo } from '@/types';
import { CloudRain, Thermometer, Droplets, CalendarDays } from 'lucide-react';

interface WeatherWidgetProps {
  weather: WeatherInfo;
}

export default function WeatherWidget({ weather }: WeatherWidgetProps) {
  if (!weather) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-6 rounded-3xl border border-slate-700/40 bg-slate-800/30 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
      
      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Expected Conditions</h3>
          <div className="flex items-end gap-3">
            <span className="text-4xl font-bold text-white">{weather.temperature}°C</span>
            <span className="text-lg font-medium text-blue-400 mb-1">{weather.season}</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 mb-2">
              <CloudRain className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-slate-200">{weather.rainfall}</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Rainfall (mm)</span>
          </div>
          
          <div className="w-px h-12 bg-slate-700/50" />
          
          <div className="flex flex-col items-center">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 mb-2">
              <Droplets className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold text-slate-200">{weather.humidity}%</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Humidity</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
