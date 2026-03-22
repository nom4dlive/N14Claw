import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Cpu, Network, CheckCircle, XCircle, Play, Pause, Trash2, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import { Task } from '../types';
import { db } from '../firebase';
import { updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface CognitiveFabricProps {
  tasks: Task[];
}

export const CognitiveFabric: React.FC<CognitiveFabricProps> = ({ tasks }) => {
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [soulFilter, setSoulFilter] = useState<string>('all');

  const filteredTasks = useMemo(() => {
    if (soulFilter === 'all') return tasks;
    return tasks.filter(t => t.soulId === soulFilter);
  }, [tasks, soulFilter]);

  const toggleExpand = (taskId: string) => {
    setExpandedTaskId(expandedTaskId === taskId ? null : taskId);
  };

  const handlePlay = async (taskId: string) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), { status: 'running' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const handlePause = async (taskId: string) => {
    try {
      await updateDoc(doc(db, 'tasks', taskId), { status: 'pending' });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDelete = async (taskId: string) => {
    if (confirmDeleteId !== taskId) {
      setConfirmDeleteId(taskId);
      setTimeout(() => setConfirmDeleteId(null), 3000);
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
      setConfirmDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
    }
  };

  const souls = useMemo(() => Array.from(new Set(tasks.map(t => t.soulId))), [tasks]);

  return (
    <div className="flex flex-col gap-3 h-full overflow-hidden bg-black/20 backdrop-blur-md border border-white/5 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-white/40 text-xs font-mono uppercase tracking-[0.2em]">
          <Network size={14} />
          Cognitive Fabric
        </div>
        <select 
          value={soulFilter}
          onChange={(e) => setSoulFilter(e.target.value)}
          className="bg-black/40 border border-white/10 rounded-xl px-2 py-1 text-[9px] font-bold uppercase text-white/60 outline-none"
        >
          <option value="all">Todos</option>
          {souls.map(soul => <option key={soul} value={soul}>{soul}</option>)}
        </select>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        <AnimatePresence mode="popLayout">
          {filteredTasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors group"
            >
              <div className="flex justify-between items-start mb-1 cursor-pointer" onClick={() => toggleExpand(task.id)}>
                <div className="flex items-center gap-2">
                  <ClipboardList size={14} className="text-emerald-500" />
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider">
                    {task.soulId}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-white/30 font-mono">
                    {task.timestamp?.toDate ? task.timestamp.toDate().toLocaleTimeString() : 'Just now'}
                  </span>
                  {expandedTaskId === task.id ? <ChevronUp size={12} className="text-white/40" /> : <ChevronDown size={12} className="text-white/40" />}
                </div>
              </div>
              <p className="text-sm text-white/80 leading-relaxed font-sans mt-1">
                {task.content}
              </p>
              
              <AnimatePresence>
                {expandedTaskId === task.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mt-3 pt-3 border-t border-white/5"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-white/40">
                      <span>Status: {task.status}</span>
                      <span>Type: {task.type || 'N/A'}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handlePlay(task.id); }}
                        className="p-1.5 bg-white/5 rounded-lg hover:bg-emerald-500/20 text-white/60 hover:text-emerald-400 transition-colors"
                        title="Iniciar"
                      >
                        <Play size={14} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handlePause(task.id); }}
                        className="p-1.5 bg-white/5 rounded-lg hover:bg-amber-500/20 text-white/60 hover:text-amber-400 transition-colors"
                        title="Pausar"
                      >
                        <Pause size={14} />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleDelete(task.id); }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          confirmDeleteId === task.id 
                            ? 'bg-red-500 text-white animate-pulse' 
                            : 'bg-white/5 text-white/60 hover:bg-red-500/20 hover:text-red-400'
                        }`}
                        title={confirmDeleteId === task.id ? "Clique novamente para confirmar" : "Excluir"}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-2 flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${
                  task.status === 'completed' ? 'bg-emerald-500' : 
                  task.status === 'running' ? 'bg-blue-500 animate-pulse' : 'bg-amber-500'
                }`} />
                <span className="text-[9px] uppercase tracking-tighter text-white/40 font-mono">
                  {task.status}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
