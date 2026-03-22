import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Brain, Activity, Database, Network, Search, Layers, Clock, Zap } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

export const CFRPanel: React.FC = () => {
  const [memoryLogs, setMemoryLogs] = useState<any[]>([]);
  const [decisionLogs, setDecisionLogs] = useState<any[]>([]);

  useEffect(() => {
    // Fetch Ecosystem Events (Memory/Context)
    const qEvents = query(collection(db, 'ecosystem_events'), orderBy('timestamp', 'desc'), limit(20));
    const unsubscribeEvents = onSnapshot(qEvents, (snapshot) => {
      const events: any[] = [];
      snapshot.forEach((doc) => {
        events.push({ id: doc.id, ...doc.data() });
      });
      setMemoryLogs(events);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'ecosystem_events');
    });

    // Fetch Tasks (Decisions/Actions)
    const qTasks = query(collection(db, 'tasks'), orderBy('timestamp', 'desc'), limit(20));
    const unsubscribeTasks = onSnapshot(qTasks, (snapshot) => {
      const tasks: any[] = [];
      snapshot.forEach((doc) => {
        tasks.push({ id: doc.id, ...doc.data() });
      });
      setDecisionLogs(tasks);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tasks');
    });

    return () => {
      unsubscribeEvents();
      unsubscribeTasks();
    };
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-20 h-full flex flex-col">
      <SectionHeader 
        title="Auditoria Cognitiva" 
        subtitle="Cognitive Fabric Registry & Long-term Context" 
        icon={<Brain size={24} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Eventos de Memória', val: memoryLogs.length, sub: 'Registros Recentes', icon: <Brain className="text-purple-400" />, color: 'hover:border-purple-500/30' },
          { label: 'Decisões Tomadas', val: decisionLogs.length, sub: 'Ações Executadas', icon: <Database className="text-blue-400" />, color: 'hover:border-blue-500/30' },
          { label: 'RAG Flow', val: 'Optimal', sub: 'Retrieval Latency: 42ms', icon: <Activity className="text-emerald-400" />, color: 'hover:border-emerald-500/30' }
        ].map((stat, i) => (
          <div key={i} className={`glass-panel p-8 border transition-colors group cursor-default ${stat.color}`}>
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
            <h4 className="text-3xl font-black text-white mb-1 tracking-tighter">{stat.val}</h4>
            <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">{stat.label}</p>
            <p className="text-[9px] text-white/20 font-mono mt-2">{stat.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        <div className="glass-panel p-6 border border-white/5 flex flex-col h-[500px]">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
            <Layers size={16} className="text-purple-400" />
            Logs de Memória (Ecosystem)
          </h3>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
            {memoryLogs.map(log => (
              <div key={log.id} className="p-3 bg-black/40 border border-white/5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">{log.soulId}</span>
                  <span className="text-[9px] font-mono text-white/30 flex items-center gap-1">
                    <Clock size={10} />
                    {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                  </span>
                </div>
                <p className="text-xs text-white/80 line-clamp-2 mb-1">"{log.dialogue}"</p>
                <p className="text-[10px] text-white/40 italic line-clamp-1">Pensamento: {log.internalThought}</p>
              </div>
            ))}
            {memoryLogs.length === 0 && (
              <div className="text-center text-white/20 text-sm italic mt-10">Nenhum log de memória encontrado.</div>
            )}
          </div>
        </div>

        <div className="glass-panel p-6 border border-white/5 flex flex-col h-[500px]">
          <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
            <Zap size={16} className="text-blue-400" />
            Logs de Decisão (Tasks)
          </h3>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
            {decisionLogs.map(log => (
              <div key={log.id} className="p-3 bg-black/40 border border-white/5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{log.soulId}</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] font-mono px-2 py-0.5 rounded-full uppercase tracking-widest ${
                      log.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                      log.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>
                      {log.status}
                    </span>
                    <span className="text-[9px] font-mono text-white/30 flex items-center gap-1">
                      <Clock size={10} />
                      {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-white/80 line-clamp-2">{log.content}</p>
              </div>
            ))}
            {decisionLogs.length === 0 && (
              <div className="text-center text-white/20 text-sm italic mt-10">Nenhum log de decisão encontrado.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
