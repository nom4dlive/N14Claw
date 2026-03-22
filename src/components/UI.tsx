import React from 'react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const StatCard: React.FC<{ icon: React.ReactNode, title: string, value: string, sub?: string, trend?: 'up' | 'down' | 'neutral', trendValue?: string }> = ({ icon, title, value, sub, trend, trendValue }) => (
  <div className="glass-panel p-6 hover:border-emerald-500/30 transition-all group relative overflow-hidden">
    <div className="flex items-start justify-between mb-6">
      <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      {trend && (
        <div className={cn(
          "text-[10px] font-bold px-2 py-1 rounded-md border",
          trend === 'up' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : 
          trend === 'down' ? "bg-red-500/10 border-red-500/20 text-red-400" : 
          "bg-white/5 border-white/10 text-white/40"
        )}>
          {trendValue ? trendValue : (trend === 'up' ? '+12%' : trend === 'down' ? '-5%' : 'STABLE')}
        </div>
      )}
    </div>
    <div className="space-y-1">
      <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest">{title}</h4>
      <div className="text-2xl font-black text-white tracking-tighter group-hover:text-emerald-400 transition-colors">{value}</div>
      {sub && <p className="text-[9px] text-white/20 font-mono uppercase truncate">{sub}</p>}
    </div>
    <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full group-hover:bg-emerald-500/10 transition-all duration-700" />
  </div>
);

export const SectionHeader: React.FC<{ title: string, subtitle: string, icon?: React.ReactNode }> = ({ title, subtitle, icon }) => (
  <div className="flex items-center justify-between mb-8">
    <div className="flex items-center gap-4">
      {icon && <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-400">{icon}</div>}
      <div>
        <h2 className="text-2xl font-black text-white uppercase italic tracking-tighter">{title}</h2>
        <p className="text-[10px] text-white/40 font-bold uppercase tracking-[0.3em] mt-1">{subtitle}</p>
      </div>
    </div>
  </div>
);

export const Tooltip: React.FC<{ children: React.ReactNode, content: string }> = ({ children, content }) => (
  <div className="group relative flex items-center justify-center">
    {children}
    <div className="absolute left-full ml-2 px-2 py-1 bg-black text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-white/10">
      {content}
    </div>
  </div>
);

export const ProgressBar: React.FC<{ progress: number, label?: string }> = ({ progress, label }) => (
  <div className="w-full space-y-1">
    {label && <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest">{label}</div>}
    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
      <motion.div 
        className="h-full bg-emerald-500"
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>
  </div>
);
