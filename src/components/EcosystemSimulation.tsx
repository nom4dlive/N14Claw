import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Network, Play, Loader2, MessageSquare, Target, Users2, Database, Activity, Shield, Zap, Star } from 'lucide-react';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { GEMINI_MODELS, SOULS } from '../constants';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { SoulId } from '../types';

interface EcosystemEvent {
  id: string;
  soulId: SoulId;
  action: string;
  dialogue: string;
  internalThought: string;
  timestamp: any;
}

export const EcosystemSimulation: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [events, setEvents] = useState<EcosystemEvent[]>([]);
  const [scenario, setScenario] = useState('Uma anomalia de energia foi detectada no reator central. As personas precisam negociar a alocação de recursos para evitar um colapso, considerando seus objetivos individuais.');
  const [complexity, setComplexity] = useState('medium');

  useEffect(() => {
    const q = query(collection(db, 'ecosystem_events'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newEvents: EcosystemEvent[] = [];
      snapshot.forEach((doc) => {
        newEvents.push({ id: doc.id, ...doc.data() } as EcosystemEvent);
      });
      setEvents(newEvents.reverse());
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'ecosystem_events');
    });

    return () => unsubscribe();
  }, []);

  const runSimulationStep = async () => {
    setIsRunning(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const recentHistory = events.slice(-5).map(e => `[${e.soulId.toUpperCase()}]: ${e.dialogue} (Thought: ${e.internalThought})`).join('\n');
      
      const prompt = `
      Você é o motor de simulação de um ecossistema multiagente.
      Cenário atual: ${scenario}
      Nível de complexidade da simulação: ${complexity}
      
      Personas ativas:
      ${Object.values(SOULS).map(s => `- ${s.name} (${s.identity?.role}): ${s.identity?.communicationStyle}. Objetivos: ${s.identity?.personalGoals.join(', ')}. Postura: ${s.identity?.socialStance}`).join('\n')}
      
      Histórico recente:
      ${recentHistory || 'Nenhuma interação ainda. Inicie a discussão.'}
      
      Gere o próximo passo da simulação. Escolha UMA persona para agir/falar com base no contexto.
      Se a complexidade for "Alta", force as personas a considerarem restrições severas, conflitos de interesse e consequências de longo prazo.
      Retorne um objeto JSON:
      {
        "soulId": "aria" | "dex" | "orion" | "atlas" | "marmota_strategist" | "marmota_automator" | "marmota_engagement",
        "action": "Descrição da ação física ou no sistema",
        "dialogue": "O que a persona diz para os outros",
        "internalThought": "O raciocínio interno, memórias acessadas ou adaptação de estratégia"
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

      const result = JSON.parse(response.text || '{}');
      
      if (result.soulId) {
        await addDoc(collection(db, 'ecosystem_events'), {
          soulId: result.soulId,
          action: result.action,
          dialogue: result.dialogue,
          internalThought: result.internalThought,
          timestamp: serverTimestamp()
        });

        // Log telemetry
        await addDoc(collection(db, 'telemetry'), {
          id: crypto.randomUUID(),
          type: 'ECOSYSTEM_STEP_GENERATED',
          source: 'ECOSYSTEM_ENGINE',
          payload: { soulId: result.soulId, action: result.action },
          timestamp: serverTimestamp()
        });
      }

    } catch (error) {
      console.error("Simulation Error:", error);
      handleFirestoreError(error, OperationType.CREATE, 'ecosystem_events');
    } finally {
      setIsRunning(false);
    }
  };

  const getSoulIcon = (id: string) => {
    switch(id) {
      case 'aria': return <Shield size={16} />;
      case 'dex': return <Zap size={16} />;
      case 'orion': return <Activity size={16} />;
      case 'atlas': return <Star size={16} />;
      default: return <Users2 size={16} />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10 h-full flex flex-col">
      <SectionHeader 
        title="Ecossistema Multiagente" 
        subtitle="Simulação de Interação, Adaptação e Coordenação Social" 
        icon={<Network size={24} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Control Panel */}
        <div className="col-span-1 flex flex-col gap-6">
          <div className="glass-panel p-6 border border-white/5">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Database size={16} className="text-emerald-400" />
              Parâmetros da Simulação
            </h3>
                        <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 block">Nível de Complexidade</label>
                <select 
                  value={complexity}
                  onChange={(e) => setComplexity(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white/80 focus:border-emerald-500/50 focus:outline-none transition-colors"
                >
                  <option value="low">Baixa (Simples)</option>
                  <option value="medium">Média (Moderada)</option>
                  <option value="high">Alta (Complexa)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-2 block">Cenário Ativo</label>
                <textarea 
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl p-3 text-xs text-white/80 focus:border-emerald-500/50 focus:outline-none transition-colors resize-none h-24 custom-scrollbar"
                />
              </div>

              <button 
                onClick={runSimulationStep}
                disabled={isRunning}
                className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl transition-all ${
                  isRunning ? 'bg-white/5 text-white/20' : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                }`}
              >
                {isRunning ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                <span className="text-xs font-bold uppercase tracking-widest">
                  {isRunning ? 'Processando Dinâmica...' : 'Avançar Simulação (1 Step)'}
                </span>
              </button>
            </div>
          </div>

          <div className="glass-panel p-6 border border-white/5 flex-1 overflow-y-auto custom-scrollbar">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Users2 size={16} className="text-blue-400" />
              Estado das Personas
            </h3>
            <div className="space-y-4">
              {Object.values(SOULS).map(soul => (
                <div key={soul.id} className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="p-1.5 bg-white/10 rounded-lg text-white/60">
                      {getSoulIcon(soul.id)}
                    </div>
                    <div className="text-xs font-bold text-white uppercase tracking-widest">{soul.name}</div>
                    <div className="ml-auto text-[9px] px-2 py-0.5 bg-white/10 rounded-full text-white/40 uppercase">
                      {soul.identity?.role}
                    </div>
                  </div>
                  <div className="text-[10px] text-white/60 mb-1">
                    <span className="text-white/40">Stance:</span> {soul.identity?.socialStance}
                  </div>
                  <div className="text-[10px] text-white/60 line-clamp-2">
                    <span className="text-white/40">Goal:</span> {soul.identity?.personalGoals[0]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Simulation Feed */}
        <div className="col-span-2 glass-panel p-6 border border-white/5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <MessageSquare size={16} className="text-purple-400" />
              Log de Interação Neural
            </h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest">Engine Online</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
            {events.length === 0 ? (
              <div className="h-full flex items-center justify-center text-white/20 text-sm italic">
                Nenhum evento registrado. Inicie a simulação.
              </div>
            ) : (
              events.map((event) => (
                <div key={event.id} className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-white/10 rounded-lg text-white/60">
                        {getSoulIcon(event.soulId)}
                      </div>
                      <span className="text-xs font-bold text-white uppercase tracking-widest">{event.soulId}</span>
                    </div>
                    <span className="text-[9px] font-mono text-white/30">
                      {event.timestamp?.toDate ? event.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                    </span>
                  </div>
                  
                  <div className="text-sm text-white/80 leading-relaxed pl-9">
                    <span className="text-emerald-400 font-bold mr-2">DIZ:</span>
                    "{event.dialogue}"
                  </div>
                  
                  <div className="text-xs text-white/50 pl-9 border-l-2 border-white/10 ml-2 py-1">
                    <span className="text-blue-400 font-bold mr-2">AÇÃO:</span>
                    {event.action}
                  </div>
                  
                  <div className="text-xs text-amber-400/70 italic pl-9 border-l-2 border-amber-500/20 ml-2 py-1 bg-amber-500/5 rounded-r-lg">
                    <span className="text-amber-500 font-bold mr-2 not-italic">PENSAMENTO:</span>
                    {event.internalThought}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
