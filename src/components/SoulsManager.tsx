import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Users, Power, Settings, Trash2, Layers, Brain, Shield, Zap, Activity, Info, Star, Target, MessageSquare, Users2, Plus, X } from 'lucide-react';
import { SoulId, Soul } from '../types';
import { db } from '../firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc, deleteDoc, query } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface SoulsManagerProps {
  activeSoulId: SoulId;
  onSelect: (id: SoulId) => void;
}

export const SoulsManager: React.FC<SoulsManagerProps> = ({ activeSoulId, onSelect }) => {
  const [souls, setSouls] = useState<Soul[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newSoul, setNewSoul] = useState<Partial<Soul>>({ name: '', role: '', description: '', identity: { name: '', role: 'strategist', communicationStyle: '', personalGoals: [], contextualMemory: [], socialStance: 'neutral' } });

  useEffect(() => {
    const q = query(collection(db, 'souls'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedSouls = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Soul));
      setSouls(loadedSouls);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'souls');
    });
    return () => unsubscribe();
  }, []);

  const handleCreate = async () => {
    if (!newSoul.name || !newSoul.role) return;
    await addDoc(collection(db, 'souls'), { ...newSoul, status: 'idle', lastActive: new Date().toISOString() });
    setIsCreating(false);
    setNewSoul({ name: '', role: '', description: '', identity: { name: '', role: 'strategist', communicationStyle: '', personalGoals: [], contextualMemory: [], socialStance: 'neutral' } });
  };

  const updateSoul = async (id: string, updates: Partial<Soul>) => {
    await updateDoc(doc(db, 'souls', id), updates);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <SectionHeader 
        title="Matriz de Almas" 
        subtitle="Gestão de Identidades e Personas Neurais" 
        icon={<Users size={24} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {souls.map((soul) => {
          const isActive = activeSoulId === soul.id;
          return (
            <div key={soul.id} className={`glass-panel p-6 border ${isActive ? 'border-emerald-500/30' : 'border-white/5'}`}>
              <h4 className="text-lg font-black text-white">{soul.name}</h4>
              <textarea 
                value={soul.identity?.communicationStyle || ''}
                onChange={(e) => updateSoul(soul.id, { identity: { ...soul.identity!, communicationStyle: e.target.value } })}
                className="w-full bg-black/40 text-xs p-2 rounded mb-2"
                placeholder="Estilo de comunicação..."
              />
              <div className="space-y-1">
                {soul.identity?.personalGoals.map((goal, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    {goal}
                    <button onClick={() => updateSoul(soul.id, { identity: { ...soul.identity!, personalGoals: soul.identity!.personalGoals.filter((_, idx) => idx !== i) } })}><X size={12}/></button>
                  </div>
                ))}
                <button onClick={() => updateSoul(soul.id, { identity: { ...soul.identity!, personalGoals: [...soul.identity!.personalGoals, 'Novo objetivo'] } })} className="text-[10px] text-emerald-400">+ Adicionar Objetivo</button>
              </div>
            </div>
          );
        })}

        <div onClick={() => setIsCreating(true)} className="glass-panel p-6 border border-dashed border-white/10 flex flex-col justify-center items-center cursor-pointer">
          <Plus size={32} className="text-white/20" />
          <span className="text-sm font-bold text-white/40">Forjar Nova Alma</span>
        </div>
      </div>

      {isCreating && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="glass-panel p-8 w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">Forjar Nova Alma</h3>
            <input placeholder="Nome" value={newSoul.name} onChange={e => setNewSoul({...newSoul, name: e.target.value})} className="w-full bg-black/40 p-3 mb-2 rounded" />
            <input placeholder="Papel" value={newSoul.role} onChange={e => setNewSoul({...newSoul, role: e.target.value})} className="w-full bg-black/40 p-3 mb-2 rounded" />
            <input placeholder="Descrição" value={newSoul.description} onChange={e => setNewSoul({...newSoul, description: e.target.value})} className="w-full bg-black/40 p-3 mb-2 rounded" />
            <input placeholder="Estilo de Comunicação" value={newSoul.identity?.communicationStyle} onChange={e => setNewSoul({...newSoul, identity: {...newSoul.identity!, communicationStyle: e.target.value}})} className="w-full bg-black/40 p-3 mb-2 rounded" />
            <select value={newSoul.identity?.socialStance} onChange={e => setNewSoul({...newSoul, identity: {...newSoul.identity!, socialStance: e.target.value as any}})} className="w-full bg-black/40 p-3 mb-2 rounded">
              <option value="cooperative">Cooperative</option>
              <option value="competitive">Competitive</option>
              <option value="neutral">Neutral</option>
            </select>
            <button onClick={handleCreate} className="bg-emerald-500 text-black px-4 py-2 rounded">Criar</button>
            <button onClick={() => setIsCreating(false)} className="ml-2">Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
};
