import React, { useState, useEffect } from 'react';
import { SectionHeader, StatCard } from './UI';
import { Activity, Cpu, Database, Radio, Shield, Zap, Globe, Boxes } from 'lucide-react';
import { CognitiveFabric } from './CognitiveFabric';
import { Traceboard } from './Traceboard';
import { CognitiveGraph } from './CognitiveGraph';
import { Task, TelemetryEvent, CognitiveNode, CognitiveLink } from '../types';

interface DashboardProps {
  tasks: Task[];
  telemetry: TelemetryEvent[];
  graphData: { nodes: CognitiveNode[], links: CognitiveLink[] };
  isLive: boolean;
  isRecording: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ tasks, telemetry, graphData, isLive, isRecording }) => {
  const [latency, setLatency] = useState(0);
  const [uptime, setUptime] = useState(100);
  
  useEffect(() => {
    let frameId: number;
    let lastTime = performance.now();
    
    const measureLatency = () => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;
      
      // Expected delta is ~16.6ms at 60fps. Anything above that is "latency" or lag.
      // We'll smooth it out.
      setLatency(prev => {
        const currentLatency = Math.max(0, delta - 16.6);
        return Math.round((prev * 0.9) + (currentLatency * 0.1));
      });
      
      frameId = requestAnimationFrame(measureLatency);
    };
    
    frameId = requestAnimationFrame(measureLatency);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    // Simulate uptime calculation based on telemetry errors
    const errorCount = telemetry.filter(t => t.type.includes('ERROR') || t.type.includes('FAIL')).length;
    const totalEvents = Math.max(telemetry.length, 1);
    const currentUptime = 100 - ((errorCount / totalEvents) * 100);
    setUptime(Number(currentUptime.toFixed(2)));
  }, [telemetry]);

  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const activeThreads = tasks.filter(t => t.status === 'running').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  
  // Calculate a pseudo-real kernel load based on active threads and latency
  const baseLoad = 5; // 5% base load
  const threadLoad = activeThreads * 15; // 15% per active thread
  const latencyLoad = Math.min(latency, 50); // up to 50% load from latency
  const kernelLoad = Math.min(100, Math.round(baseLoad + threadLoad + latencyLoad));
  
  const kernelTrend = kernelLoad > 50 ? 'up' : kernelLoad < 20 ? 'down' : 'neutral';
  const fabricTrend = activeThreads > 0 ? 'up' : 'neutral';
  const hitlTrend = pendingTasks > 0 ? 'up' : 'neutral';

  const pulseStatus = isRecording ? 'Recording' : isLive ? 'Listening' : 'Offline';
  const pulseSub = isLive ? 'Voice Link Active' : 'Voice Link Inactive';
  const pulseTrend = isRecording ? 'up' : isLive ? 'neutral' : 'down';

  const kernelTrendValue = kernelLoad > 50 ? `+${kernelLoad - 50}%` : kernelLoad < 20 ? `-${20 - kernelLoad}%` : 'STABLE';
  const fabricTrendValue = activeThreads > 0 ? `+${activeThreads}` : 'STABLE';
  const hitlTrendValue = pendingTasks > 0 ? `+${pendingTasks}` : 'STABLE';
  const pulseTrendValue = isRecording ? 'ACTIVE' : isLive ? 'STABLE' : 'OFFLINE';

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <SectionHeader 
        title="Centro de Comando" 
        subtitle="Orquestração Global de Kernel & Telemetria" 
        icon={<Activity size={24} />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Cpu size={20} className="text-emerald-400" />} title="Carga do Kernel" value={`${kernelLoad}%`} sub={`${latency}ms Latency`} trend={kernelTrend} trendValue={kernelTrendValue} />
        <StatCard icon={<Database size={20} className="text-blue-400" />} title="Cognitive Fabric" value={activeThreads.toString()} sub={`${completedTasks} Completed`} trend={fabricTrend} trendValue={fabricTrendValue} />
        <StatCard icon={<Radio size={20} className="text-purple-400" />} title="Neural Pulse" value={pulseStatus} sub={pulseSub} trend={pulseTrend} trendValue={pulseTrendValue} />
        <StatCard icon={<Shield size={20} className="text-amber-400" />} title="HITL Queue" value={pendingTasks.toString()} sub="Security Level 14" trend={hitlTrend} trendValue={hitlTrendValue} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:h-[600px]">
        <div className="md:col-span-4 flex flex-col gap-6 min-h-0">
          <div className="flex-1 min-h-[300px]">
            <CognitiveFabric tasks={tasks} />
          </div>
          <div className="h-[250px]">
            <Traceboard events={telemetry} />
          </div>
        </div>
        
        <div className="md:col-span-8 flex flex-col gap-6 min-h-0">
          <div className="flex-1 min-h-[300px]">
            <CognitiveGraph nodes={graphData.nodes} links={graphData.links} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:h-[150px]">
            <div className="glass-panel p-4 flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400"><Globe size={20} /></div>
              <div>
                <div className="text-[10px] font-bold text-white/40 uppercase">CDP Bridge</div>
                <div className="text-lg font-black text-white">{telemetry.length > 0 ? 'ESTÁVEL' : 'WAITING'}</div>
              </div>
            </div>
            <div className="glass-panel p-4 flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400"><Boxes size={20} /></div>
              <div>
                <div className="text-[10px] font-bold text-white/40 uppercase">Workspace</div>
                <div className="text-lg font-black text-white">CONNECTED</div>
              </div>
            </div>
            <div className="glass-panel p-4 flex items-center gap-4">
              <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400"><Zap size={20} /></div>
              <div>
                <div className="text-[10px] font-bold text-white/40 uppercase">Uptime</div>
                <div className="text-lg font-black text-white">{uptime}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
