import React, { useState } from 'react';
import { SectionHeader } from './UI';
import { Shield, CheckCircle, XCircle, Clock, AlertTriangle, RefreshCcw, Lock, Unlock, Settings2 } from 'lucide-react';

export const ExecApprovals: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'policy' | 'history'>('pending');

  const pending = [
    { id: '1', agentId: 'dex', tool: 'terminal_bash', args: { command: 'rm -rf /tmp/old_cache' }, timestamp: new Date().toISOString(), status: 'pending' },
    { id: '2', agentId: 'aria', tool: 'ifood_manager', args: { action: 'update_price', item_id: '123', new_price: 25.90 }, timestamp: new Date().toISOString(), status: 'pending' }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Fila HITL" 
        subtitle="Human-In-The-Loop Protocol: Auditoria & Autorização Rigorosa" 
        icon={<Lock size={24} />}
      />

      <div className="flex items-center justify-between">
        <div className="flex glass-panel p-1 border-white/5">
          {(['pending', 'policy', 'history'] as const).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t ? 'bg-emerald-500 text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
              {t === 'pending' ? 'Aguardando' : t === 'policy' ? 'Políticas' : 'Histórico'}
            </button>
          ))}
        </div>
        <button className="p-4 glass-panel hover:border-emerald-500/30 transition-all text-white/40 hover:text-white">
          <RefreshCcw size={18} />
        </button>
      </div>

      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pending.map(req => (
            <div key={req.id} className="glass-panel border-amber-500/20 overflow-hidden group hover:border-amber-500/40 transition-all duration-500">
              <div className="p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="flex items-start gap-6">
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
                    <AlertTriangle size={24} className="animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black uppercase tracking-widest text-white/40">{req.agentId}</span>
                      <span className="text-[10px] text-white/10">•</span>
                      <span className="text-[10px] font-mono text-white/20">{new Date(req.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <h4 className="text-xl font-black text-white tracking-tight uppercase italic flex items-center gap-3">
                      {req.tool}
                      <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-md border border-red-500/20 not-italic">CRITICAL ACTION</span>
                    </h4>
                    <div className="mt-4 bg-black/40 rounded-xl p-4 border border-white/5 font-mono text-[11px] text-white/60 max-w-3xl overflow-auto custom-scrollbar">
                      {JSON.stringify(req.args, null, 2)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-row lg:flex-col gap-3">
                  <button className="flex-1 lg:w-48 py-4 rounded-xl bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3">
                    <CheckCircle size={18} /> Aprovar
                  </button>
                  <button className="flex-1 lg:w-48 py-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-3">
                    <XCircle size={18} /> Rejeitar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'policy' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="glass-panel p-10 space-y-8 border-emerald-500/10">
            <div className="flex items-center gap-4">
              <Unlock className="text-emerald-400" size={24} />
              <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Auto-Aprovação</h4>
            </div>
            <div className="space-y-3">
              {['web_search', 'file_read', 'slack_notify'].map(tool => (
                <div key={tool} className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-between group">
                  <span className="text-xs font-mono text-emerald-400/60">{tool}</span>
                  <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Permitido</span>
                </div>
              ))}
            </div>
          </section>

          <section className="glass-panel p-10 space-y-8 border-red-500/10">
            <div className="flex items-center gap-4">
              <Lock className="text-red-400" size={24} />
              <h4 className="text-xl font-black text-white uppercase italic tracking-tighter">Ação Restrita (HITL)</h4>
            </div>
            <div className="space-y-3">
              {['terminal_bash', 'file_write', 'ifood_manager'].map(tool => (
                <div key={tool} className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 flex items-center justify-between group">
                  <span className="text-xs font-mono text-red-400/60">{tool}</span>
                  <span className="text-[9px] font-black text-red-500 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Bloqueado</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
