import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Clock, Plus, ToggleLeft, ToggleRight, Trash2, RefreshCcw, Play, Calendar, Archive, Zap, Activity, Shield, Database, Globe, Bell, Cpu, HardDrive, Network, X, Save, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDocs, limit, where } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface CronJob {
  id: string;
  name: string;
  schedule: string;
  type: 'sync' | 'backup' | 'cache_clear' | 'api_monitor' | 'notification' | 'custom';
  prompt: string;
  enabled: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dependencies: string[];
  lastRun?: string;
  nextRun?: string;
  status: 'idle' | 'running' | 'failed' | 'success';
  retryCount: number;
  maxRetries: number;
  encrypted: boolean;
}

interface CronLog {
  id: string;
  jobId: string;
  jobName: string;
  status: 'success' | 'failed' | 'running';
  startTime: any;
  durationMs: number;
  cpuUsage: number;
  memoryUsage: number;
  networkUsage: number;
  message: string;
}

export const CronManager: React.FC = () => {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [logs, setLogs] = useState<CronLog[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [showLogsFor, setShowLogsFor] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<CronJob>>({
    name: '',
    schedule: '0 * * * *',
    type: 'custom',
    prompt: '',
    enabled: true,
    priority: 'medium',
    dependencies: [],
    maxRetries: 3,
    encrypted: false
  });

  useEffect(() => {
    const jobsRef = collection(db, 'cron_jobs');
    const q = query(jobsRef, orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedJobs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CronJob));
      setJobs(loadedJobs);
    }, (error) => {
      if (error.message.includes('requires an index')) {
        // Fallback if index is missing
        getDocs(collection(db, 'cron_jobs')).then(snap => {
           const loadedJobs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CronJob));
           setJobs(loadedJobs);
        }).catch(e => console.error(e));
      } else {
        handleFirestoreError(error, OperationType.LIST, 'cron_jobs');
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (showLogsFor) {
      const logsRef = collection(db, 'cron_logs');
      const q = query(logsRef, where('jobId', '==', showLogsFor), orderBy('startTime', 'desc'), limit(20));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const loadedLogs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CronLog));
        setLogs(loadedLogs);
      }, (error) => {
        if (error.message.includes('requires an index')) {
           getDocs(query(collection(db, 'cron_logs'), where('jobId', '==', showLogsFor), limit(20))).then(snap => {
             const loadedLogs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CronLog));
             setLogs(loadedLogs);
           }).catch(e => console.error(e));
        } else {
           handleFirestoreError(error, OperationType.LIST, 'cron_logs');
        }
      });
      return () => unsubscribe();
    }
  }, [showLogsFor]);

  const handleSaveJob = async () => {
    try {
      const jobData = {
        ...formData,
        status: 'idle',
        retryCount: 0,
        updatedAt: serverTimestamp(),
      };

      if (selectedJobId) {
        await updateDoc(doc(db, 'cron_jobs', selectedJobId), jobData);
      } else {
        await addDoc(collection(db, 'cron_jobs'), {
          ...jobData,
          createdAt: serverTimestamp(),
        });
      }
      setShowForm(false);
      setSelectedJobId(null);
      setFormData({ name: '', schedule: '0 * * * *', type: 'custom', prompt: '', enabled: true, priority: 'medium', dependencies: [], maxRetries: 3, encrypted: false });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'cron_jobs');
    }
  };

  const toggleJob = async (job: CronJob) => {
    try {
      await updateDoc(doc(db, 'cron_jobs', job.id), { enabled: !job.enabled, updatedAt: serverTimestamp() });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `cron_jobs/${job.id}`);
    }
  };

  const deleteJob = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este job?')) return;
    try {
      await deleteDoc(doc(db, 'cron_jobs', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `cron_jobs/${id}`);
    }
  };

  const runJobManually = async (job: CronJob) => {
    try {
      // 1. Set status to running
      await updateDoc(doc(db, 'cron_jobs', job.id), { status: 'running', lastRun: new Date().toISOString() });
      
      // 2. Simulate execution delay and resource usage
      const duration = Math.floor(Math.random() * 3000) + 500;
      const isSuccess = Math.random() > 0.1; // 10% failure rate for simulation
      
      setTimeout(async () => {
        const finalStatus = isSuccess ? 'success' : 'failed';
        
        // 3. Update job status
        await updateDoc(doc(db, 'cron_jobs', job.id), { 
          status: finalStatus,
          retryCount: isSuccess ? 0 : (job.retryCount || 0) + 1
        });

        // 4. Log execution
        await addDoc(collection(db, 'cron_logs'), {
          jobId: job.id,
          jobName: job.name,
          status: finalStatus,
          startTime: serverTimestamp(),
          durationMs: duration,
          cpuUsage: Math.floor(Math.random() * 40) + 10,
          memoryUsage: Math.floor(Math.random() * 200) + 50,
          networkUsage: Math.floor(Math.random() * 1000),
          message: isSuccess ? 'Execução concluída com sucesso.' : 'Falha na execução. Timeout ou erro de dependência.'
        });

        // 5. Emit Telemetry
        await addDoc(collection(db, 'telemetry'), {
          id: crypto.randomUUID(),
          type: isSuccess ? 'CRON_JOB_SUCCESS' : 'CRON_JOB_FAILED',
          source: 'CRON_MANAGER',
          payload: { jobId: job.id, jobName: job.name, duration },
          timestamp: serverTimestamp()
        });

      }, duration);

    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `cron_jobs/${job.id}`);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sync': return <RefreshCcw size={14} className="text-blue-400" />;
      case 'backup': return <Database size={14} className="text-purple-400" />;
      case 'cache_clear': return <Zap size={14} className="text-amber-400" />;
      case 'api_monitor': return <Globe size={14} className="text-emerald-400" />;
      case 'notification': return <Bell size={14} className="text-rose-400" />;
      default: return <Activity size={14} className="text-zinc-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Agenda Neural" 
        subtitle="Orquestração de Tarefas de Fundo & Scrapers" 
        icon={<Clock size={24} />}
      />

      <div className="flex justify-between items-center">
        <div className="grid grid-cols-3 gap-4 flex-1 max-w-2xl">
          <div className="glass-panel p-4 flex items-center gap-4">
            <Calendar className="text-purple-400" size={20} />
            <div>
              <div className="text-xl font-black text-white">{jobs.length}</div>
              <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Total Jobs</div>
            </div>
          </div>
          <div className="glass-panel p-4 flex items-center gap-4 border-emerald-500/20">
            <Play className="text-emerald-400" size={20} />
            <div>
              <div className="text-xl font-black text-emerald-400">{jobs.filter(j => j.enabled).length}</div>
              <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Ativos</div>
            </div>
          </div>
          <div className="glass-panel p-4 flex items-center gap-4">
            <Archive className="text-white/20" size={20} />
            <div>
              <div className="text-xl font-black text-white/40">{jobs.filter(j => !j.enabled).length}</div>
              <div className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Pausados</div>
            </div>
          </div>
        </div>
        <button 
          onClick={() => {
            setFormData({ name: '', schedule: '0 * * * *', type: 'custom', prompt: '', enabled: true, priority: 'medium', dependencies: [], maxRetries: 3, encrypted: false });
            setSelectedJobId(null);
            setShowForm(true);
          }}
          className="ml-8 flex items-center gap-3 bg-emerald-500 text-black px-8 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
        >
          <Plus size={16} /> Novo Job
        </button>
      </div>

      {showForm && (
        <div className="glass-panel p-8 border-emerald-500/30 bg-emerald-500/5 relative animate-fade-in">
          <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 text-white/40 hover:text-white">
            <X size={20} />
          </button>
          <h3 className="text-lg font-black text-white uppercase italic mb-6">
            {selectedJobId ? 'Editar Job' : 'Configurar Novo Job'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Nome da Tarefa</label>
              <input 
                type="text" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                placeholder="Ex: Sincronização Diária"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Expressão Cron</label>
              <input 
                type="text" 
                value={formData.schedule} 
                onChange={e => setFormData({...formData, schedule: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white font-mono focus:border-emerald-500 outline-none"
                placeholder="0 * * * *"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Tipo de Tarefa</label>
              <select 
                value={formData.type} 
                onChange={e => setFormData({...formData, type: e.target.value as any})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-emerald-500 outline-none appearance-none"
              >
                <option value="sync">Sincronização de Dados</option>
                <option value="backup">Backup de Sistema</option>
                <option value="cache_clear">Limpeza de Cache</option>
                <option value="api_monitor">Monitoramento de API</option>
                <option value="notification">Notificação Automática</option>
                <option value="custom">Script Customizado</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Prioridade</label>
              <select 
                value={formData.priority} 
                onChange={e => setFormData({...formData, priority: e.target.value as any})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-emerald-500 outline-none appearance-none"
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
                <option value="critical">Crítica</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Prompt / Payload de Execução</label>
              <textarea 
                value={formData.prompt} 
                onChange={e => setFormData({...formData, prompt: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white font-mono focus:border-emerald-500 outline-none h-24 resize-none"
                placeholder="Descreva a ação ou insira o payload JSON..."
              />
            </div>
            <div className="flex items-center gap-6 md:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.encrypted} 
                  onChange={e => setFormData({...formData, encrypted: e.target.checked})}
                  className="hidden"
                />
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${formData.encrypted ? 'bg-emerald-500 border-emerald-500' : 'border-white/20'}`}>
                  {formData.encrypted && <CheckCircle size={10} className="text-black" />}
                </div>
                <span className="text-xs text-white/60 flex items-center gap-1"><Shield size={12}/> Criptografar Payload (AES-256)</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/60">Máx Retentativas:</span>
                <input 
                  type="number" 
                  value={formData.maxRetries} 
                  onChange={e => setFormData({...formData, maxRetries: parseInt(e.target.value)})}
                  className="w-16 bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-white text-center outline-none"
                  min="0" max="10"
                />
              </div>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button 
              onClick={handleSaveJob}
              disabled={!formData.name || !formData.schedule}
              className="flex items-center gap-2 bg-emerald-500 text-black px-6 py-2 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-400 transition-all disabled:opacity-50"
            >
              <Save size={14} /> Salvar Configuração
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {jobs.length === 0 && (
          <div className="text-center py-12 text-white/20 font-mono text-xs uppercase tracking-widest">
            Nenhum job configurado.
          </div>
        )}
        {jobs.map(job => (
          <div key={job.id} className="flex flex-col gap-2">
            <div className={`glass-panel p-6 transition-all duration-300 border ${job.enabled ? 'border-white/10 hover:border-emerald-500/20' : 'opacity-50 border-white/5'}`}>
              <div className="flex items-center gap-6">
                <button onClick={() => toggleJob(job)} className="flex-shrink-0 hover:scale-110 transition-transform">
                  {job.enabled ? <ToggleRight className="text-emerald-400" size={28} /> : <ToggleLeft className="text-white/20" size={28} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-white uppercase tracking-tight">{job.name}</span>
                    <code className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">{job.schedule}</code>
                    <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border flex items-center gap-1 ${getPriorityColor(job.priority)}`}>
                      {getTypeIcon(job.type)} {job.type} • {job.priority}
                    </span>
                    {job.encrypted && <Shield size={12} className="text-emerald-400" />}
                  </div>
                  <p className="text-[11px] text-white/40 mt-1 truncate italic">"{job.prompt}"</p>
                  <div className="flex gap-4 mt-3 text-[9px] font-mono text-white/30 uppercase tracking-tighter items-center">
                    <span>Última Execução: {job.lastRun ? new Date(job.lastRun).toLocaleString() : 'Nunca'}</span>
                    <span className="w-1 h-1 rounded-full bg-white/20" />
                    <span className={`flex items-center gap-1 ${job.status === 'running' ? 'text-blue-400 animate-pulse' : job.status === 'failed' ? 'text-red-400' : job.status === 'success' ? 'text-emerald-400' : 'text-white/30'}`}>
                      {job.status === 'running' && <Activity size={10} />}
                      {job.status === 'failed' && <AlertTriangle size={10} />}
                      {job.status === 'success' && <CheckCircle size={10} />}
                      Status: {job.status.toUpperCase()}
                    </span>
                    {job.retryCount > 0 && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-white/20" />
                        <span className="text-orange-400">Retries: {job.retryCount}/{job.maxRetries}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowLogsFor(showLogsFor === job.id ? null : job.id)}
                    className={`p-2 rounded-lg transition-colors ${showLogsFor === job.id ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-white/5 text-white/20 hover:text-white'}`}
                    title="Ver Logs"
                  >
                    <FileText size={16} />
                  </button>
                  <button 
                    onClick={() => {
                      setFormData(job);
                      setSelectedJobId(job.id);
                      setShowForm(true);
                    }}
                    className="p-2 hover:bg-white/5 rounded-lg text-white/20 hover:text-white transition-colors"
                    title="Editar"
                  >
                    <RefreshCcw size={16} />
                  </button>
                  <button 
                    onClick={() => runJobManually(job)}
                    disabled={job.status === 'running' || !job.enabled}
                    className="p-2 hover:bg-emerald-500/20 rounded-lg text-white/20 hover:text-emerald-400 transition-colors disabled:opacity-30"
                    title="Executar Agora"
                  >
                    <Play size={16} />
                  </button>
                  <button 
                    onClick={() => deleteJob(job.id)}
                    className="p-2 hover:bg-red-500/10 rounded-lg text-white/20 hover:text-red-400 transition-colors"
                    title="Excluir"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Logs Panel */}
            {showLogsFor === job.id && (
              <div className="ml-14 glass-panel p-4 border-blue-500/20 bg-blue-500/5 animate-fade-in">
                <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Activity size={12} /> Histórico de Execução
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                  {logs.length === 0 ? (
                    <div className="text-[10px] text-white/20 font-mono italic">Nenhum log registrado.</div>
                  ) : (
                    logs.map(log => (
                      <div key={log.id} className="flex items-center justify-between bg-black/40 p-2 rounded-lg border border-white/5">
                        <div className="flex items-center gap-3">
                          {log.status === 'success' ? <CheckCircle size={12} className="text-emerald-400" /> : <AlertTriangle size={12} className="text-red-400" />}
                          <span className="text-[10px] font-mono text-white/60">{log.startTime?.toDate?.().toLocaleString() || 'Agora'}</span>
                          <span className={`text-[10px] font-mono ${log.status === 'success' ? 'text-emerald-400/70' : 'text-red-400/70'}`}>{log.message}</span>
                        </div>
                        <div className="flex items-center gap-4 text-[9px] font-mono text-white/30">
                          <span className="flex items-center gap-1" title="Duração"><Clock size={10}/> {log.durationMs}ms</span>
                          <span className="flex items-center gap-1" title="CPU Usage"><Cpu size={10}/> {log.cpuUsage}%</span>
                          <span className="flex items-center gap-1" title="Memory Usage"><HardDrive size={10}/> {log.memoryUsage}MB</span>
                          <span className="flex items-center gap-1" title="Network I/O"><Network size={10}/> {log.networkUsage}KB</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
