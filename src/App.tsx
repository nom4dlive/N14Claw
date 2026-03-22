import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Power, Shield, Zap, Activity, Info, AlertCircle, Terminal, LogIn, Users, Volume2, VolumeX, Menu } from 'lucide-react';
import { db, auth } from './firebase';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp, getDocFromServer, doc, writeBatch, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { Tooltip, ProgressBar } from './components/UI';

import { SoulId, Soul, Task, TelemetryEvent, CognitiveNode, CognitiveLink } from './types';
import { SOULS, GEMINI_MODELS } from './constants';
import { useMultimodalGateway } from './hooks/useMultimodalGateway';
import { handleFirestoreError, OperationType } from './utils/firestoreErrorHandler';

import { AgentSelector } from './components/AgentSelector';
import { CognitiveFabric } from './components/CognitiveFabric';
import { CognitiveGraph } from './components/CognitiveGraph';
import { Traceboard } from './components/Traceboard';
import { AnalystPanel } from './components/AnalystPanel';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { NeuralPulseVisualizer } from './components/NeuralPulseVisualizer';
import { SystemConsole } from './components/SystemConsole';
import { SoulsManager } from './components/SoulsManager';
import { MissionControl } from './components/MissionControl';
import { SettingsPanel } from './components/SettingsPanel';
import { CommChannels } from './components/CommChannels';
import { NeuralChat } from './components/NeuralChat';
import { CFRPanel } from './components/CFRPanel';
import { SkillsManager } from './components/SkillsManager';
import { MCPServersManager } from './components/MCPServersManager';
import { ToolsCatalog } from './components/ToolsCatalog';
import { EcosystemSimulation } from './components/EcosystemSimulation';
import { LabPanel } from './components/LabPanel';
import { ScriptoriumPanel } from './components/ScriptoriumPanel';
import { GovernancePanel } from './components/GovernancePanel';
import { CronManager } from './components/CronManager';
import { ExecApprovals } from './components/ExecApprovals';

const PendingPanel: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-full text-white/20">
    <Zap size={48} className="mb-4 opacity-20" />
    <h2 className="text-2xl font-black uppercase tracking-widest italic">{title}</h2>
    <p className="text-xs font-mono mt-2 tracking-[0.3em]">MODULE_UNDER_CONSTRUCTION</p>
  </div>
);
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-black text-white p-8">
          <AlertCircle size={48} className="text-red-500 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Neural Link Severed</h1>
          <p className="text-white/40 text-center max-w-md mb-6">
            A critical error occurred in the Cognitive Fabric. The kernel has been isolated.
          </p>
          <pre className="bg-white/5 p-4 rounded-xl text-xs font-mono text-red-400 overflow-auto max-w-full">
            {JSON.stringify(this.state.error, null, 2)}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-8 px-6 py-3 bg-emerald-500 rounded-xl font-bold hover:bg-emerald-400 transition-colors"
          >
            Re-initialize Kernel
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [activeSoulId, setActiveSoulId] = useState<SoulId>('aria');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const prevTasksRef = useRef<Task[]>([]);

  useEffect(() => {
    prevTasksRef.current.forEach(prevTask => {
      const currentTask = tasks.find(t => t.id === prevTask.id);
      if (currentTask && currentTask.status !== prevTask.status) {
        if (currentTask.status === 'completed') {
          addNotification(`Tarefa ${currentTask.content.substring(0, 10)}... concluída`, 'success');
        } else if (currentTask.status === 'failed') {
          addNotification(`Tarefa ${currentTask.content.substring(0, 10)}... falhou`, 'error');
        }
      }
    });
    prevTasksRef.current = tasks;
  }, [tasks]);
  const [telemetry, setTelemetry] = useState<TelemetryEvent[]>([]);
  const [analysis, setAnalysis] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isBooted, setIsBooted] = useState(false);
  const [activeOperations, setActiveOperations] = useState<{id: string, label: string, progress: number}[]>([]);
  const [notifications, setNotifications] = useState<{id: string, message: string, type: 'success' | 'error'}[]>([]);
  const [pendingAction, setPendingAction] = useState<{ type: 'switch_soul', soulId: SoulId } | { type: 'clear_telemetry' } | null>(null);

  const addNotification = (message: string, type: 'success' | 'error') => {
    const id = crypto.randomUUID();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  const { 
    isLive, 
    transcription, 
    isRecording, 
    audioData, 
    isSpeaking,
    startLiveSession, 
    stopLiveSession, 
    toggleRecording, 
    speak,
    stopSpeaking
  } = useMultimodalGateway(activeSoulId);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Connection Test
  useEffect(() => {
    if (isAuthReady && user) {
      const testConnection = async () => {
        try {
          await getDocFromServer(doc(db, 'test', 'connection'));
        } catch (error) {
          if (error instanceof Error && error.message.includes('the client is offline')) {
            console.error("Please check your Firebase configuration.");
          }
        }
      };
      testConnection();
    }
  }, [isAuthReady, user]);

  // Firestore Listeners
  useEffect(() => {
    if (!isAuthReady || !user) return;

    const tasksPath = 'tasks';
    const tasksQuery = query(collection(db, tasksPath), orderBy('timestamp', 'desc'), limit(20));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      const newTasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
      setTasks(newTasks);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, tasksPath);
    });

    const telemetryPath = 'telemetry';
    const telemetryQuery = query(collection(db, telemetryPath), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribeTelemetry = onSnapshot(telemetryQuery, (snapshot) => {
      const newEvents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TelemetryEvent));
      setTelemetry(newEvents);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, telemetryPath);
    });

    return () => {
      unsubscribeTasks();
      unsubscribeTelemetry();
    };
  }, [isAuthReady, user]);

  // Neural Pulse Logic (High Intelligence Analysis)
  useEffect(() => {
    if (transcription && transcription.length > 20) {
      const analyze = async () => {
        setIsAnalyzing(true);
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const response = await ai.models.generateContent({
            model: GEMINI_MODELS.CORE,
            contents: `As N14Claw Master Orchestrator, analyze the following neural pulse input from Soul ${activeSoulId}:
            "${transcription}"
            
            Provide a high-level strategic analysis, architectural implications, and recommended actions. 
            Use search grounding if necessary to provide real-time context.`,
            config: {
              thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
              tools: activeSoulId === 'aria' ? [{ googleSearch: {} }] : undefined
            }
          });
          setAnalysis(response.text || '');
          
          // Speech Synthesis
          if (response.text) {
            speak(response.text.substring(0, 500)); // Speak first 500 chars
          }

          // Log Analysis Event
          const path = 'telemetry';
          await addDoc(collection(db, path), {
            id: crypto.randomUUID(),
            type: 'NEURAL_ANALYSIS_COMPLETE',
            source: 'ORCHESTRATOR',
            payload: { soulId: activeSoulId, analysisSnippet: response.text?.substring(0, 100), analysis: response.text },
            timestamp: serverTimestamp()
          });
        } catch (error) {
          console.error("Analysis Error:", error);
        } finally {
          setIsAnalyzing(false);
        }
      };

      const timer = setTimeout(analyze, 3000);
      return () => clearTimeout(timer);
    }
  }, [transcription, activeSoulId]);

  // Voice-to-Action Logic
  useEffect(() => {
    if (transcription) {
      const lowerTranscription = transcription.toLowerCase();
      if (lowerTranscription.includes('ativar dex') || lowerTranscription.includes('activate dex')) {
        if (activeSoulId !== 'dex') setPendingAction({ type: 'switch_soul', soulId: 'dex' });
      } else if (lowerTranscription.includes('ativar aria') || lowerTranscription.includes('activate aria')) {
        if (activeSoulId !== 'aria') setPendingAction({ type: 'switch_soul', soulId: 'aria' });
      } else if (lowerTranscription.includes('ativar orion') || lowerTranscription.includes('activate orion')) {
        if (activeSoulId !== 'orion') setPendingAction({ type: 'switch_soul', soulId: 'orion' });
      } else if (lowerTranscription.includes('limpar telemetria') || lowerTranscription.includes('clear telemetry')) {
        setPendingAction({ type: 'clear_telemetry' });
      }
    }
  }, [transcription, activeSoulId]);

  // Cognitive Graph Data
  const graphData = useMemo(() => {
    const nodes: CognitiveNode[] = [
      { id: 'aria', label: 'ARIA', type: 'soul', val: 20 },
      { id: 'dex', label: 'DEX', type: 'soul', val: 20 },
      { id: 'orion', label: 'ORION', type: 'soul', val: 20 },
    ];
    const links: CognitiveLink[] = [];

    tasks.forEach(task => {
      nodes.push({ id: task.id, label: task.content.substring(0, 15) + '...', type: 'task', val: 10 });
      links.push({ source: task.soulId, target: task.id });
    });

    return { nodes, links };
  }, [tasks]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      setIsBooted(false);
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  const handleBoot = async () => {
    if (!user) {
      await handleLogin();
    }
    setIsBooted(true);
    const path = 'telemetry';
    try {
      await addDoc(collection(db, path), {
        id: crypto.randomUUID(),
        type: 'KERNEL_BOOT',
        source: 'ORCHESTRATOR',
        payload: { status: 'online' },
        timestamp: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleClearTelemetry = async () => {
    const path = 'telemetry';
    try {
      const snapshot = await getDocs(collection(db, path));
      const batch = writeBatch(db);
      snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      setTelemetry([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const renderActivePanel = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard tasks={tasks} telemetry={telemetry} graphData={graphData} isLive={isLive} isRecording={isRecording} />;
      case 'console':
        return <SystemConsole events={telemetry} onClear={handleClearTelemetry} />;
      case 'channels':
        return <CommChannels />;
      case 'workflows':
        return <MissionControl />;
      case 'ecosystem':
        return <EcosystemSimulation />;
      case 'chat':
        return <NeuralChat activeSoulId={activeSoulId} onResponse={speak} isSpeaking={isSpeaking} onStopSpeaking={stopSpeaking} />;
      case 'analyst':
        return <AnalystPanel analysis={analysis} isAnalyzing={isAnalyzing} isSpeaking={isSpeaking} onStopSpeaking={stopSpeaking} />;
      case 'cfr':
        return <CFRPanel />;
      case 'skills':
        return <SkillsManager />;
      case 'mcp-servers':
        return <MCPServersManager />;
      case 'souls':
        return <SoulsManager activeSoulId={activeSoulId} onSelect={setActiveSoulId} />;
      case 'tools':
        return <ToolsCatalog />;
      case 'lab':
        return <LabPanel />;
      case 'scriptorium':
        return <ScriptoriumPanel />;
      case 'governance':
        return <GovernancePanel />;
      case 'cron':
        return <CronManager />;
      case 'security':
        return <ExecApprovals />;
      case 'settings':
        return <SettingsPanel />;
      default:
        return <PendingPanel title={activeTab.toUpperCase()} />;
    }
  };

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#050505]">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || !isBooted) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#050505] text-white">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="w-32 h-32 border-4 border-emerald-500/20 rounded-full flex items-center justify-center relative">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-t-4 border-emerald-500 rounded-full"
            />
            <Activity size={48} className="text-emerald-500" />
          </div>
        </motion.div>
        <h1 className="mt-8 text-3xl font-bold tracking-tighter uppercase">N14Claw Master Orchestrator</h1>
        <p className="text-white/40 font-mono text-xs mt-2 tracking-[0.3em]">KERNEL_VERSION_2.5.0_STABLE</p>
        
        <div className="flex flex-col gap-4 mt-12">
          {!user ? (
            <button 
              onClick={handleLogin}
              className="px-10 py-4 bg-white text-black rounded-2xl font-bold flex items-center gap-3 hover:bg-white/90 transition-all"
            >
              <LogIn size={20} />
              AUTHENTICATE WITH GOOGLE
            </button>
          ) : (
            <button 
              onClick={handleBoot}
              className="px-10 py-4 bg-emerald-500/10 border border-emerald-500/50 rounded-2xl font-bold text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all duration-500"
            >
              INITIALIZE KERNEL
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="h-screen w-screen flex bg-[#050505] overflow-hidden">
        <Sidebar 
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          status={{ status: 'online', version: '2.5.0' }}
          onLogout={handleLogout}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="h-20 flex items-center justify-between px-4 md:px-8 border-b border-white/5 bg-black/20 shrink-0">
            <div className="flex items-center gap-6">
              <button className="md:hidden text-white" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}>
                <Menu size={24} />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Neural Link: Stable</span>
              </div>
              <div className="h-4 w-px bg-white/10" />
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Active Soul:</span>
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">{activeSoulId}</span>
              </div>
              <AnimatePresence>
                {notifications.map(n => (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${n.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}
                  >
                    {n.message}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-4">
              {activeOperations.length > 0 && (
                <div className="w-48">
                  <ProgressBar progress={activeOperations[0].progress} label={activeOperations[0].label} />
                </div>
              )}
              {isSpeaking && (
                <Tooltip content="Mute Master">
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={stopSpeaking}
                    className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/50 text-red-400 flex items-center gap-2"
                  >
                    <VolumeX size={16} />
                    <span className="text-[9px] font-bold uppercase tracking-widest">Mute Master</span>
                  </motion.button>
                </Tooltip>
              )}

              <Tooltip content={isLive ? 'Terminate Link' : 'Establish Link'}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={isLive ? stopLiveSession : startLiveSession}
                  className={`flex items-center gap-3 px-5 py-2 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all duration-300 ${
                    isLive ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                  } border`}
                >
                  <Power size={14} />
                  {isLive ? 'Terminate Link' : 'Establish Link'}
                </motion.button>
              </Tooltip>
              
              {isLive && (
                <motion.button
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={toggleRecording}
                  className={`p-2.5 rounded-xl border transition-all duration-300 ${
                    isRecording ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-white/5 border-white/10 text-white/40'
                  }`}
                >
                  {isRecording ? <Mic size={16} /> : <MicOff size={16} />}
                </motion.button>
              )}

              <div className="h-8 w-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <Users size={14} className="text-emerald-400" />
                )}
              </div>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
            {isLive && (
              <div className="mb-8">
                <NeuralPulseVisualizer isLive={isLive} isRecording={isRecording} audioData={audioData} />
              </div>
            )}

            {/* Confirmation Modal */}
            <AnimatePresence>
              {pendingAction && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-8"
                >
                  <div className="bg-zinc-900 border border-emerald-500/30 p-8 rounded-3xl max-w-md w-full shadow-2xl">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="p-3 bg-emerald-500/20 rounded-2xl">
                        <Shield size={24} className="text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">Confirm Action</h3>
                        <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Security Protocol Active</p>
                      </div>
                    </div>
                    
                    <p className="text-white/70 mb-8 leading-relaxed">
                      {pendingAction.type === 'switch_soul' ? (
                        <>Soul <span className="text-emerald-400 font-bold uppercase">{pendingAction.soulId}</span> is requesting kernel access. Confirm identity switch?</>
                      ) : (
                        <>Request to <span className="text-red-400 font-bold uppercase">PURGE TELEMETRY LOGS</span> detected. This action is irreversible. Proceed?</>
                      )}
                    </p>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setPendingAction(null)}
                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white/60 font-bold transition-colors"
                      >
                        Abort
                      </button>
                      <button 
                        onClick={() => {
                          if (pendingAction.type === 'switch_soul') {
                            setActiveSoulId(pendingAction.soulId);
                          } else if (pendingAction.type === 'clear_telemetry') {
                            handleClearTelemetry();
                          }
                          setPendingAction(null);
                        }}
                        className={`flex-1 py-3 ${pendingAction.type === 'clear_telemetry' ? 'bg-red-500 hover:bg-red-400' : 'bg-emerald-500 hover:bg-emerald-400'} rounded-xl text-black font-bold transition-colors`}
                      >
                        Authorize
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {renderActivePanel()}
          </main>

          {/* Footer / Transcription Bar */}
          <AnimatePresence>
            {isLive && (
              <motion.footer
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="mx-8 mb-8 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-4 shrink-0"
              >
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <Terminal size={16} className="text-emerald-400" />
                </div>
                <div className="flex-1 text-xs font-mono text-emerald-400/80 truncate">
                  {transcription || "Listening for neural pulse..."}
                </div>
                {isRecording && (
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(i => (
                      <motion.div
                        key={i}
                        animate={{ height: [4, 16, 4] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                        className="w-1 bg-emerald-500 rounded-full"
                      />
                    ))}
                  </div>
                )}
              </motion.footer>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ErrorBoundary>
  );
}
