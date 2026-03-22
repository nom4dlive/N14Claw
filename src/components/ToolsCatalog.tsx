import React, { useState } from 'react';
import { SectionHeader } from './UI';
import { Wrench, RefreshCcw, Search, Play, Loader2, Network, ShieldAlert, ArrowRight } from 'lucide-react';
import { TOOLS_DATABASE, Tool } from '../data/tools';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { GEMINI_MODELS } from '../constants';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const ToolsCatalog: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Simulator State
  const [missionPrompt, setMissionPrompt] = useState('Preciso organizar uma reunião de crise com a equipe de engenharia, analisar os logs de erro recentes no BigQuery, gerar um relatório no Docs e enviar um resumo no canal do Google Chat.');
  const [isSimulating, setIsSimulating] = useState(false);
  const [routingPlan, setRoutingPlan] = useState<any | null>(null);

  const categories = ['All', 'Workspace', 'Google Cloud API', 'AI & ML', 'Execution', 'Other'];

  const filtered = TOOLS_DATABASE.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const runRoutingSimulation = async () => {
    setIsSimulating(true);
    setRoutingPlan(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const availableToolsList = TOOLS_DATABASE.map(t => `- ${t.name} (${t.id}): ${t.desc}`).join('\n');
      
      const prompt = `
      Você é o Roteador Dinâmico de Habilidades do N14Claw.
      Sua tarefa é analisar a missão abaixo e criar um plano de execução selecionando as ferramentas corretas do catálogo.
      
      Catálogo Disponível:
      ${availableToolsList}
      
      Missão: "${missionPrompt}"
      
      Gere um plano de roteamento em formato JSON estrito:
      {
        "strategy": "Breve explicação da estratégia de roteamento",
        "steps": [
          {
            "stepNumber": 1,
            "toolId": "id_da_ferramenta",
            "action": "O que a ferramenta fará",
            "executionType": "sequential" | "parallel",
            "fallbackStrategy": "O que fazer se a ferramenta falhar"
          }
        ]
      }
      `;

      const response = await ai.models.generateContent({
        model: GEMINI_MODELS.CORE,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: "application/json"
        }
      });

      const plan = JSON.parse(response.text || '{}');
      setRoutingPlan(plan);

      // Log telemetry
      await addDoc(collection(db, 'telemetry'), {
        id: crypto.randomUUID(),
        type: 'TOOL_ROUTING_SIMULATION',
        source: 'TOOLS_CATALOG',
        payload: { mission: missionPrompt, plan },
        timestamp: serverTimestamp()
      });

    } catch (error) {
      console.error("Routing Simulation Error:", error);
      handleFirestoreError(error, OperationType.CREATE, 'telemetry');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Catálogo de Tools & Armamento" 
        subtitle="Gestão de Habilidades, Roteamento Dinâmico e Integração Google Workspace/Cloud" 
        icon={<Wrench size={24} />}
      />

      {/* Dynamic Routing Simulator */}
      <div className="glass-panel p-8 border border-white/5">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400">
            <Network size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white uppercase tracking-tight">Simulador de Roteamento Dinâmico</h3>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-mono">Autonomia Adaptativa & Orquestração Multi-API</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 block">Contexto da Missão</label>
              <textarea 
                value={missionPrompt}
                onChange={(e) => setMissionPrompt(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm text-white/80 focus:border-purple-500/50 focus:outline-none transition-colors resize-none h-32 custom-scrollbar"
              />
            </div>
            <button 
              onClick={runRoutingSimulation}
              disabled={isSimulating}
              className={`w-full flex items-center justify-center gap-2 p-4 rounded-xl transition-all ${
                isSimulating ? 'bg-white/5 text-white/20' : 'bg-purple-500 text-white hover:bg-purple-400 shadow-lg shadow-purple-500/20'
              }`}
            >
              {isSimulating ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
              <span className="text-sm font-bold uppercase tracking-widest">
                {isSimulating ? 'Calculando Rotas...' : 'Gerar Plano de Roteamento'}
              </span>
            </button>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-2xl p-6 overflow-y-auto custom-scrollbar h-64">
            {isSimulating ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-purple-400">
                <Loader2 size={32} className="animate-spin" />
                <span className="text-xs font-mono uppercase tracking-widest animate-pulse">Analisando Catálogo de Armamento...</span>
              </div>
            ) : routingPlan ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-2">Estratégia Global</h4>
                  <p className="text-sm text-white/80 leading-relaxed">{routingPlan.strategy}</p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Fluxo de Execução</h4>
                  {routingPlan.steps.map((step: any, idx: number) => {
                    const tool = TOOLS_DATABASE.find(t => t.id === step.toolId);
                    return (
                      <div key={idx} className="relative pl-6 border-l-2 border-white/10 pb-4 last:pb-0">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-black border-2 border-purple-500 flex items-center justify-center">
                          <span className="text-[8px] font-bold text-white">{step.stepNumber}</span>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold text-white uppercase tracking-widest">{tool?.name || step.toolId}</span>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-bold tracking-widest ${step.executionType === 'parallel' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                              {step.executionType}
                            </span>
                          </div>
                          <p className="text-xs text-white/60 mb-3">{step.action}</p>
                          <div className="flex items-start gap-2 text-[10px] text-amber-400/80 bg-amber-500/10 p-2 rounded-lg">
                            <ShieldAlert size={12} className="shrink-0 mt-0.5" />
                            <span><strong className="uppercase">Fallback:</strong> {step.fallbackStrategy}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-white/20 text-sm italic">
                Aguardando parâmetros da missão para roteamento...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Catalog Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-1 relative w-full">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ferramenta por nome ou descrição..."
            className="w-full bg-black/40 border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-all"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto custom-scrollbar pb-2 md:pb-0">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-white/5 text-white/40 border border-transparent hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(tool => (
          <div key={tool.id} className="glass-panel p-6 flex flex-col group hover:border-white/20 transition-all h-full">
            <div className="flex gap-4 items-start mb-4">
              <div className="p-3 bg-black/30 rounded-xl group-hover:scale-110 transition-transform shadow-inner border border-white/5 shrink-0">
                {tool.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="text-sm font-black text-white uppercase tracking-tight truncate pr-2">{tool.name}</h4>
                  <span className={`shrink-0 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${
                    tool.status === 'Online' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                    tool.status.includes('HITL') ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 
                    'bg-slate-500/10 text-slate-400 border-slate-500/20'
                  }`}>
                    {tool.status}
                  </span>
                </div>
                <div className="text-[9px] font-mono text-white/30 uppercase tracking-widest">
                  {tool.category} • Complexidade: {tool.complexity}
                </div>
              </div>
            </div>
            
            <p className="text-xs text-white/60 mb-4 leading-relaxed flex-1">{tool.desc}</p>
            
            <div className="space-y-3 border-t border-white/5 pt-4 mt-auto">
              <div>
                <div className="text-[9px] font-bold text-emerald-400/70 uppercase tracking-widest mb-1">Capacidades (Armamento)</div>
                <div className="flex flex-wrap gap-1.5">
                  {tool.capabilities.map((cap, i) => (
                    <span key={i} className="text-[9px] px-2 py-0.5 bg-emerald-500/5 text-emerald-400/80 rounded border border-emerald-500/10">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="text-[9px] font-bold text-amber-400/70 uppercase tracking-widest mb-1">Limitações</div>
                <ul className="text-[10px] text-white/40 list-disc list-inside">
                  {tool.limitations.map((lim, i) => (
                    <li key={i} className="truncate" title={lim}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
