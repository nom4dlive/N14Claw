import React from 'react';
import { SectionHeader } from './UI';
import { Shield, Workflow, ChevronRight, Book, Scale, Activity, Eye, RefreshCcw, XCircle, FileText } from 'lucide-react';

export const GovernancePanel: React.FC = () => {
  const categories = [
    { id: 'workflows', name: 'Fluxos de Trabalho', icon: <Workflow size={18} />, color: 'text-blue-400', files: ['deploy-kernel.yaml', 'rag-sync.yaml'] },
    { id: 'specs', name: 'Especificações', icon: <Book size={18} />, color: 'text-purple-400', files: ['api-v2.md', 'security-policy.md'] },
    { id: 'rules', name: 'Regras & Lógica', icon: <Scale size={18} />, color: 'text-amber-400', files: ['hitl-rules.json', 'rls-config.json'] }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Governança" 
        subtitle="Motor de Governança: Sincronização OpenSpec & Auditoria de Lógica" 
        icon={<Shield size={24} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {categories.map(cat => (
          <div key={cat.id} className="glass-panel p-8 space-y-6 flex flex-col h-full">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl bg-black/40 flex items-center justify-center border border-white/10 ${cat.color}`}>
                {cat.icon}
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">{cat.name}</h3>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
              {cat.files.map(file => (
                <button
                  key={file}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-emerald-500/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <FileText size={14} className="text-white/20 group-hover:text-emerald-400" />
                    <span className="text-[11px] font-mono text-white/40 group-hover:text-white truncate max-w-[150px]">{file}</span>
                  </div>
                  <ChevronRight size={14} className="text-white/10 opacity-0 group-hover:opacity-100 transition-all" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-10 flex flex-col items-center justify-center text-center bg-black/20 border-dashed border-white/10">
        <Activity size={48} className="text-white/5 mb-6" />
        <h4 className="text-lg font-black text-white uppercase tracking-widest mb-2">Auditoria em Tempo Real</h4>
        <p className="text-xs text-white/40 max-w-md leading-relaxed">
          O Kernel monitora todas as mutações de estado e valida contra as regras de governança definidas nos arquivos OpenSpec.
        </p>
      </div>
    </div>
  );
};
