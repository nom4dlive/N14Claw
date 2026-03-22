import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Play, Activity, Zap, Terminal, Layers, Code, Cpu, Search, Plus, Trash2, Pause, CheckCircle, AlertTriangle } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface Mission {
  id: string;
  goal: string;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
}

export const MissionControl: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'missions'), orderBy('goal'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMissions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Mission));
      setMissions(loadedMissions);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'missions');
    });
    return () => unsubscribe();
  }, []);

  const handleCreateMission = async () => {
    if (!newGoal) return;
    await addDoc(collection(db, 'missions'), { goal: newGoal, status: 'idle' });
    setNewGoal('');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <SectionHeader 
        title="Mission Control" 
        subtitle="Defina objetivos, o sistema cuida da execução" 
        icon={<Play size={24} />}
      />

      <div className="glass-panel p-6 border border-white/5 flex gap-4">
        <input 
          value={newGoal}
          onChange={(e) => setNewGoal(e.target.value)}
          placeholder="O que você quer alcançar hoje?"
          className="flex-1 bg-black/40 border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-white/20 focus:border-emerald-500/50 outline-none"
        />
        <button onClick={handleCreateMission} className="bg-emerald-500 text-black px-6 rounded-xl font-bold uppercase tracking-widest hover:bg-emerald-400 transition-colors">
          Criar Missão
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {missions.map((m) => (
          <div key={m.id} className="glass-panel p-6 border border-white/5 flex flex-col justify-between">
            <h4 className="text-lg font-bold text-white mb-4">{m.goal}</h4>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase text-white/40">Status: {m.status}</span>
              <button className="bg-white/5 px-4 py-2 rounded-lg text-xs font-bold text-white hover:bg-white/10 transition-colors">
                Detalhes
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
