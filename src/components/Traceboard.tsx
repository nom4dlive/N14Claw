import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Activity, BarChart3, Radio } from 'lucide-react';
import { TelemetryEvent } from '../types';

interface TraceboardProps {
  events: TelemetryEvent[];
}

export const Traceboard: React.FC<TraceboardProps> = ({ events }) => {
  const [metrics, setMetrics] = useState({ cpu: '24%', mem: '1.2GB', net: '12ms' });

  useEffect(() => {
    let lastTime = performance.now();
    
    const updateMetrics = () => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;
      
      // Simulate CPU based on frame time variance
      const cpuLoad = Math.min(100, Math.max(5, Math.round((delta - 16.6) * 2) + 10));
      
      // Try to get real memory if available (Chrome only)
      let memStr = '1.2GB';
      if ((performance as any).memory) {
        const usedJSHeapSize = (performance as any).memory.usedJSHeapSize;
        memStr = (usedJSHeapSize / (1024 * 1024)).toFixed(1) + 'MB';
      } else {
        // Simulate minor fluctuations
        memStr = (1.2 + (Math.random() * 0.1 - 0.05)).toFixed(2) + 'GB';
      }
      
      // Simulate network latency based on recent events or random fluctuation
      const netLatency = Math.max(5, Math.round(12 + (Math.random() * 10 - 5)));

      setMetrics({
        cpu: `${cpuLoad}%`,
        mem: memStr,
        net: `${netLatency}ms`
      });
    };

    const interval = setInterval(updateMetrics, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-4 p-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl h-full overflow-hidden">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-white/40 text-xs font-mono uppercase tracking-[0.2em]">
          <Radio size={14} className="text-emerald-500 animate-pulse" />
          Traceboard Telemetry
        </div>
        <div className="flex gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <div className="w-2 h-2 rounded-full bg-emerald-500/20" />
          <div className="w-2 h-2 rounded-full bg-emerald-500/20" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
        {events.map((event) => (
          <div key={event.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0 group">
            <div className="text-[9px] font-mono text-white/20 w-16">
              {new Date(event.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="flex-1">
              <div className="text-[10px] font-bold text-white/60 uppercase tracking-tighter">
                {event.type}
              </div>
              <div className="text-[10px] text-white/30 truncate">
                {event.source} → {JSON.stringify(event.payload)}
              </div>
            </div>
            <Activity size={12} className="text-emerald-500/40 group-hover:text-emerald-500 transition-colors" />
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-3 gap-2 mt-2">
        {[
          { label: 'CPU', val: metrics.cpu, icon: Cpu },
          { label: 'MEM', val: metrics.mem, icon: Activity },
          { label: 'NET', val: metrics.net, icon: Radio }
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 rounded-lg p-2 border border-white/5">
            <div className="text-[8px] text-white/30 uppercase mb-1">{stat.label}</div>
            <div className="text-xs font-mono text-white/80">{stat.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Cpu = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M15 2v2" /><path d="M15 20v2" /><path d="M2 15h2" /><path d="M2 9h2" /><path d="M20 15h2" /><path d="M20 9h2" /><path d="M9 2v2" /><path d="M9 20v2" />
  </svg>
);
