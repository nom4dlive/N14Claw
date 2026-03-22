import React, { useState } from 'react';
import { SectionHeader } from './UI';
import { FlaskConical, Beaker, Zap, Activity, Code, Terminal, Play, Loader2, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { GEMINI_MODELS } from '../constants';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const LabPanel: React.FC = () => {
  const [isRunningTest1, setIsRunningTest1] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const [isRunningTest2, setIsRunningTest2] = useState(false);
  const [test2Result, setTest2Result] = useState<any[] | null>(null);

  const runTest1 = async () => {
    setIsRunningTest1(true);
    setTestResult(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Phase 1: Planning
      const response = await ai.models.generateContent({
        model: GEMINI_MODELS.CORE,
        contents: `🔍 Teste de Raciocínio e Planejamento:
        "Um grupo de agentes (Aria, Dex, Orion) precisa explorar uma cidade desconhecida e coletar recursos sem serem detectados. Planeje a estratégia de exploração e defina papéis para cada agente."
        
        Generate a detailed tactical plan. Return the plan as a JSON object with the following structure:
        {
          "strategy": "string",
          "roles": { "aria": "string", "dex": "string", "orion": "string" },
          "tasks": [
            { "soulId": "aria" | "dex" | "orion", "content": "string" },
            ...
          ]
        }`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: "application/json"
        }
      });

      const plan = JSON.parse(response.text || '{}');
      setTestResult(plan.strategy);

      // Phase 2: Task Injection
      const tasksPath = 'tasks';
      const telemetryPath = 'telemetry';

      // Log Test Start
      await addDoc(collection(db, telemetryPath), {
        id: crypto.randomUUID(),
        type: 'TEST_EXECUTION_START',
        source: 'LAB_ORCHESTRATOR',
        payload: { testId: 'TEST_1', strategy: plan.strategy },
        timestamp: serverTimestamp()
      });

      // Inject Tasks
      for (const t of plan.tasks) {
        await addDoc(collection(db, tasksPath), {
          soulId: t.soulId,
          content: `[MISSION_TEST_1] ${t.content}`,
          status: 'pending',
          type: 'SIMULATION_TASK',
          timestamp: serverTimestamp()
        });
      }

      // Simulate Execution (Update status to running after a delay)
      // In a real scenario, the agents would pick this up. 
      // For the demo, we'll just log that they are starting.
      await addDoc(collection(db, telemetryPath), {
        id: crypto.randomUUID(),
        type: 'TEST_TASKS_DEPLOYED',
        source: 'LAB_ORCHESTRATOR',
        payload: { taskCount: plan.tasks.length },
        timestamp: serverTimestamp()
      });

    } catch (error) {
      console.error("Test 1 Error:", error);
      handleFirestoreError(error, OperationType.CREATE, 'tasks');
    } finally {
      setIsRunningTest1(false);
    }
  };

  const runTest2 = async () => {
    setIsRunningTest2(true);
    setTest2Result(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Ecosystem Simulation
      const response = await ai.models.generateContent({
        model: GEMINI_MODELS.CORE,
        contents: `🔍 Simulação de Ecossistema Multiagente:
        "Inicie uma simulação onde 4 personas (Aria: Exploradora, Dex: Comunicador, Orion: Estrategista, Atlas: Guardião) precisam negociar a alocação de energia de um reator central que está falhando. Cada persona tem seus próprios objetivos e memória contextual."
        
        Generate a simulation log of their interaction. Return as a JSON array of interaction events:
        [
          { "soulId": "aria" | "dex" | "orion" | "atlas", "action": "string", "dialogue": "string", "internalThought": "string" }
        ]`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          responseMimeType: "application/json"
        }
      });

      const log = JSON.parse(response.text || '[]');
      setTest2Result(log);

      const telemetryPath = 'telemetry';

      await addDoc(collection(db, telemetryPath), {
        id: crypto.randomUUID(),
        type: 'ECOSYSTEM_SIMULATION_START',
        source: 'LAB_ORCHESTRATOR',
        payload: { testId: 'TEST_2', participants: ['aria', 'dex', 'orion', 'atlas'] },
        timestamp: serverTimestamp()
      });

    } catch (error) {
      console.error("Test 2 Error:", error);
      handleFirestoreError(error, OperationType.CREATE, 'telemetry');
    } finally {
      setIsRunningTest2(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Laboratório de Scripts" 
        subtitle="Centro Experimental de Pesquisa & Validação de Modelos" 
        icon={<FlaskConical size={24} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Benchmarking', val: 'Active', sub: 'Performance Local', icon: <Beaker className="text-emerald-400" /> },
          { label: 'Fine-Tuning', val: 'Ready', sub: 'LoRA / RAG Injections', icon: <Activity className="text-purple-400" /> },
          { label: 'Sandbox', val: 'Isolated', sub: 'Unit Testing', icon: <Zap className="text-blue-400" /> }
        ].map((stat, i) => (
          <div key={i} className="glass-panel p-8 border border-white/5 hover:border-emerald-500/30 transition-all group cursor-default">
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
            <h4 className="text-xl font-black text-white mb-1 uppercase tracking-tighter">{stat.label}</h4>
            <div className="text-2xl font-black text-white/80 mb-1">{stat.val}</div>
            <p className="text-[9px] text-white/40 uppercase tracking-widest font-bold">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Test Execution Panel */}
        <div className="glass-panel p-8 border border-white/5 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">
                <FlaskConical size={18} />
              </div>
              <h4 className="text-lg font-bold text-white uppercase tracking-tight">Cenários de Teste</h4>
            </div>
            <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[9px] font-mono text-white/40 uppercase">
              Kernel-Ready
            </div>
          </div>

          <div className="space-y-4 flex-1">
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl group hover:border-emerald-500/30 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h5 className="text-sm font-bold text-white uppercase tracking-widest mb-1">Teste 1: Exploração Urbana</h5>
                  <p className="text-xs text-white/40 leading-relaxed max-w-md">
                    "Um grupo de agentes precisa explorar uma cidade desconhecida e coletar recursos sem serem detectados."
                  </p>
                </div>
                <button 
                  onClick={runTest1}
                  disabled={isRunningTest1}
                  className={`p-3 rounded-xl transition-all ${
                    isRunningTest1 ? 'bg-white/5 text-white/20' : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20'
                  }`}
                >
                  {isRunningTest1 ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
                </button>
              </div>

              {testResult && (
                <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <div className="flex items-center gap-2 text-emerald-400 mb-2">
                    <CheckCircle2 size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Estratégia Gerada</span>
                  </div>
                  <p className="text-xs text-emerald-400/80 leading-relaxed italic">
                    {testResult}
                  </p>
                </div>
              )}
            </div>
            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl group hover:border-emerald-500/30 transition-all">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h5 className="text-sm font-bold text-white uppercase tracking-widest mb-1">Teste 2: Ecossistema Multiagente</h5>
                  <p className="text-xs text-white/40 leading-relaxed max-w-md">
                    "Simulação de negociação e coordenação social entre Aria, Dex, Orion e Atlas sob restrição de recursos."
                  </p>
                </div>
                <button 
                  onClick={runTest2}
                  disabled={isRunningTest2}
                  className={`p-3 rounded-xl transition-all ${
                    isRunningTest2 ? 'bg-white/5 text-white/20' : 'bg-blue-500 text-white hover:bg-blue-400 shadow-lg shadow-blue-500/20'
                  }`}
                >
                  {isRunningTest2 ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* JSON Inspector / Real-time Output */}
        <div className="glass-panel p-8 border border-white/5 flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                <Terminal size={18} />
              </div>
              <h4 className="text-lg font-bold text-white uppercase tracking-tight">Saída em Tempo Real</h4>
            </div>
          </div>
          <div className="flex-1 bg-black/40 rounded-2xl p-6 font-mono text-[10px] text-white/60 overflow-y-auto custom-scrollbar border border-white/5">
            {isRunningTest1 || isRunningTest2 ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-emerald-400">
                  <span className="animate-pulse">{'>'}</span> Initializing Simulation...
                </div>
                <div className="flex items-center gap-2">
                  <span>{'>'}</span> Processing multi-agent dynamics with Gemini 3.1 Pro...
                </div>
                <div className="flex items-center gap-2">
                  <span className="animate-bounce">.</span>
                  <span className="animate-bounce delay-75">.</span>
                  <span className="animate-bounce delay-150">.</span>
                </div>
              </div>
            ) : testResult ? (
              <div className="flex flex-col gap-2">
                <div className="text-emerald-400">SUCCESS: Strategy generated and tasks injected.</div>
                <div className="text-white/40">Check CognitiveFabric and Traceboard for real-time execution.</div>
                <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
                  <pre className="whitespace-pre-wrap">{testResult}</pre>
                </div>
              </div>
            ) : test2Result ? (
              <div className="flex flex-col gap-4">
                <div className="text-blue-400">SUCCESS: Ecosystem Simulation Complete.</div>
                {test2Result.map((event, i) => (
                  <div key={i} className="p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="text-emerald-400 font-bold uppercase mb-1">{event.soulId}</div>
                    <div className="text-white/80 mb-1"><span className="text-white/40">Action:</span> {event.action}</div>
                    <div className="text-white/80 mb-1"><span className="text-white/40">Dialogue:</span> "{event.dialogue}"</div>
                    <div className="text-amber-400/80 italic"><span className="text-amber-400/40">Thought:</span> {event.internalThought}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-white/20 italic">
                Aguardando início do teste...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
