import React, { useState, useMemo } from 'react';
import { Terminal, Search, Filter, Trash2, Copy, Activity, Clock, Database, ChevronDown, RefreshCcw, Brain, AlertCircle, UserCheck, Info } from 'lucide-react';
import { TelemetryEvent } from '../types';
import { cn } from './UI';

interface SystemConsoleProps {
  events: TelemetryEvent[];
  onClear: () => void;
}

export const SystemConsole: React.FC<SystemConsoleProps> = ({ events, onClear }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [history, setHistory] = useState<string[]>([]);

  const addToHistory = (cmd: string) => {
    if (cmd && !history.includes(cmd)) {
      setHistory(prev => [cmd, ...prev].slice(0, 10));
    }
  };

  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const matchesSearch = JSON.stringify(e).toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === 'all' || e.type.toLowerCase().includes(filter.toLowerCase());
      return matchesSearch && matchesFilter;
    });
  }, [events, searchTerm, filter]);

  const getLevelColor = (type: string) => {
    if (type.includes('ERROR')) return 'text-red-400';
    if (type.includes('VOICE')) return 'text-emerald-400';
    if (type.includes('KERNEL')) return 'text-blue-400';
    return 'text-white/60';
  };

  return (
    <div className="flex flex-col h-full glass-panel overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl flex-1 max-w-md">
            <Search size={14} className="text-white/20" />
            <input 
              type="text" 
              placeholder="Filtrar telemetria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addToHistory(searchTerm);
              }}
              className="bg-transparent text-xs text-white outline-none w-full font-mono"
            />
          </div>
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 text-[10px] font-bold uppercase text-white/60 outline-none"
          >
            <option value="all">Todos Eventos</option>
            <option value="VOICE">Voz</option>
            <option value="KERNEL">Kernel</option>
            <option value="AGENT">Agente</option>
          </select>
          <div className="flex gap-1">
            {history.map((cmd, i) => (
              <button key={i} onClick={() => setSearchTerm(cmd)} className="px-2 py-1 bg-white/5 rounded text-[9px] font-mono text-white/40 hover:text-white transition-colors">
                {cmd}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onClear} className="p-2 hover:bg-red-500/10 text-white/40 hover:text-red-400 rounded-lg transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] space-y-1 custom-scrollbar bg-black/20">
        {filteredEvents.map((event, idx) => (
          <div key={event.id} className="flex gap-4 group hover:bg-white/5 p-1 rounded transition-colors">
            <span className="text-white/20 shrink-0">[{new Date(event.timestamp).toLocaleTimeString()}]</span>
            <span className={cn("font-bold shrink-0 w-32", getLevelColor(event.type))}>{event.type}</span>
            <span className="text-white/60 shrink-0">[{event.source}]</span>
            <span className="text-white/80 break-all">{JSON.stringify(event.payload)}</span>
          </div>
        ))}
        {filteredEvents.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
            <Terminal size={48} className="mb-4" />
            <p className="uppercase tracking-widest font-black">Nenhum rastro detectado</p>
          </div>
        )}
      </div>

      <div className="p-3 bg-black/40 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-white/20 uppercase tracking-widest">
        <div className="flex gap-4">
          <span>Buffer: {events.length}</span>
          <span>Sincronizado: OK</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          LIVE_STREAM_ACTIVE
        </div>
      </div>
    </div>
  );
};
