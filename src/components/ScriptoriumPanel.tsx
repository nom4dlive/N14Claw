import React, { useState } from 'react';
import { SectionHeader } from './UI';
import { BookOpen, Plus, Trash2, Play, Save, Sparkles, Wand2, Terminal } from 'lucide-react';

export const ScriptoriumPanel: React.FC = () => {
  const [showForm, setShowForm] = useState(false);

  const templates = [
    { id: '1', name: 'ANALYZE_LOGS', prompt: 'Analise os logs de telemetria em busca de anomalias neurais e padrões de erro no kernel.' },
    { id: '2', name: 'CODE_REVIEW', prompt: 'Realize uma auditoria completa no código fonte, focando em segurança e otimização de performance.' },
    { id: '3', name: 'RAG_CURATION', prompt: 'Curadoria de base de conhecimento vetorial para otimização de recuperação semântica.' }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Biblioteca de Scripts" 
        subtitle="Engenharia de Prompt & Meta-Programação (Scriptorium)" 
        icon={<BookOpen size={24} />}
      />

      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <button className="px-6 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all">
            Templates
          </button>
          <button className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all">
            Snippets
          </button>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-3 bg-emerald-500 text-black px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-emerald-500/20"
        >
          <Plus size={16} />
          Forjar Novo Protocolo
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 glass-panel p-8 space-y-6 flex flex-col h-full">
          <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
            <Terminal size={14} className="text-blue-400" /> Protocolos Ativos
          </h4>
          <div className="space-y-3 overflow-y-auto custom-scrollbar pr-2">
            {templates.map(tpl => (
              <button key={tpl.id} className="w-full text-left p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-all group">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-black text-white group-hover:text-emerald-400 transition-colors uppercase">{tpl.name}</span>
                  <Sparkles size={12} className="text-white/20" />
                </div>
                <p className="text-[10px] text-white/40 line-clamp-1 italic">"{tpl.prompt}"</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 glass-panel border-dashed border-white/10 p-8 flex flex-col min-h-[500px]">
          <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6">
            <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2">
              <Wand2 size={14} className="text-purple-400" /> Canvas de Prompt
            </h4>
            <div className="flex gap-3">
              <button className="p-2 hover:bg-white/5 rounded-lg text-white/20 hover:text-white transition-colors"><Save size={16} /></button>
              <button className="p-2 hover:bg-emerald-500/10 rounded-lg text-white/20 hover:text-emerald-400 transition-colors"><Play size={16} /></button>
            </div>
          </div>

          <div className="flex-1 w-full bg-black/40 rounded-2xl border border-white/5 shadow-inner p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <p className="text-sm text-white/20 max-w-md leading-relaxed z-10 font-mono italic">
              Aguardando seleção de protocolo para renderização do editor WYSIWYG com validação de tokens e linting de RAG.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
