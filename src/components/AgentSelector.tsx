import React from 'react';
import { motion } from 'motion/react';
import { Activity, Terminal, Shield, Zap } from 'lucide-react';
import { SoulId } from '../types';
import { SOULS } from '../constants';

interface AgentSelectorProps {
  activeSoulId: SoulId;
  onSelect: (id: SoulId) => void;
}

export const AgentSelector: React.FC<AgentSelectorProps> = ({ activeSoulId, onSelect }) => {
  return (
    <div className="flex gap-4 p-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl">
      {(Object.keys(SOULS) as SoulId[]).map((id) => {
        const soul = SOULS[id];
        const isActive = activeSoulId === id;
        
        return (
          <motion.button
            key={id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(id)}
            className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 ${
              isActive 
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                : 'bg-white/5 border-transparent text-white/60 hover:bg-white/10'
            } border`}
          >
            {id === 'aria' && <Shield size={18} />}
            {id === 'dex' && <Zap size={18} />}
            {id === 'orion' && <Activity size={18} />}
            <div className="text-left">
              <div className="text-sm font-bold uppercase tracking-wider">{soul.name}</div>
              <div className="text-[10px] opacity-60">{soul.role}</div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
