import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Globe, Database, BrainCircuit, Volume2, VolumeX, Clock, Activity } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface AnalystPanelProps {
  analysis: string;
  isAnalyzing: boolean;
  isSpeaking?: boolean;
  onStopSpeaking?: () => void;
}

export const AnalystPanel: React.FC<AnalystPanelProps> = ({ analysis, isAnalyzing, isSpeaking, onStopSpeaking }) => {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'telemetry'),
      orderBy('timestamp', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const analyses: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.type === 'NEURAL_ANALYSIS_COMPLETE') {
          analyses.push({ id: doc.id, ...data });
        }
      });
      setHistory(analyses);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'telemetry');
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col gap-4 p-6 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl h-full overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 rounded-xl">
            <BrainCircuit size={20} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Analyst Panel</h2>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-mono">High-Intelligence Core</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {isSpeaking && (
            <button 
              onClick={onStopSpeaking}
              className="p-2 bg-emerald-500/20 rounded-lg transition-colors text-emerald-400 hover:bg-emerald-500/30 animate-pulse"
            >
              <Volume2 size={16} />
            </button>
          )}
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/40 hover:text-white">
            <Search size={16} />
          </button>
          <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/40 hover:text-white">
            <Globe size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar relative z-10 flex flex-col gap-6">
        {/* Current Analysis */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
          <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Activity size={14} /> Análise em Tempo Real
          </h3>
          {isAnalyzing ? (
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3 text-emerald-400/60 font-mono text-xs animate-pulse">
                <BrainCircuit size={16} />
                <span>THINKING_MODE_ACTIVE (Level: HIGH)</span>
              </div>
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-3 bg-white/5 rounded-full animate-pulse" style={{ width: `${100 - i * 10}%`, animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none">
              <div className="markdown-body">
                <ReactMarkdown>{analysis || "Aguardando pulso neural para análise..."}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>

        {/* History */}
        <div className="flex-1">
          <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Clock size={14} /> Histórico de Diagnósticos
          </h3>
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="p-4 bg-black/40 border border-white/5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">{item.payload?.soulId || item.source}</span>
                  <span className="text-[9px] font-mono text-white/30">
                    {item.timestamp?.toDate ? item.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
                <p className="text-xs text-white/60 line-clamp-3 leading-relaxed">
                  {item.payload?.analysisSnippet || item.payload?.analysis || "Análise registrada."}
                </p>
              </div>
            ))}
            {history.length === 0 && (
              <div className="text-center text-white/20 text-sm italic mt-4">Nenhum diagnóstico anterior encontrado.</div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2 text-[10px] text-white/30 font-mono">
          <Database size={12} />
          GROUNDING: GOOGLE SEARCH ACTIVE
        </div>
        <div className="text-[10px] text-emerald-400/60 font-mono animate-pulse">
          KERNEL_READY
        </div>
      </div>
    </div>
  );
};
