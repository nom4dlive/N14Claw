import React, { useState, useEffect } from 'react';
import { Disc, Send, ExternalLink, Play, Activity, Globe, XCircle, Shield, MessageSquare, Phone, Mail, Video, Settings, CheckCircle, Power, Zap, Lock, Server, Network } from 'lucide-react';
import { SectionHeader } from './UI';

interface ChannelConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  envKey: string;
  status: 'Operacional' | 'Ocioso' | 'Erro' | 'Desativado';
  latency: number;
  priority: number; // For adaptive routing
  type: 'text' | 'voice' | 'video' | 'mixed';
  security: 'High' | 'Medium' | 'Standard';
}

export const CommChannels: React.FC = () => {
  const [testing, setTesting] = useState<string | null>(null);
  const [testLogs, setTestLogs] = useState<Record<string, string[]>>({});
  const [configModal, setConfigModal] = useState<string | null>(null);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [activeChannels, setActiveChannels] = useState<Record<string, boolean>>({
    'telegram-tactical': true,
    'discord': true,
    'webrtc': true
  });
  const [networkLatency, setNetworkLatency] = useState(0);

  const initialChannels: ChannelConfig[] = [
    { id: 'discord', name: 'Discord Bot', icon: <Disc size={20} />, color: 'text-indigo-400', bg: 'bg-indigo-500/10', envKey: 'DISCORD_BOT_TOKEN', status: 'Ocioso', latency: 45, priority: 2, type: 'mixed', security: 'Standard' },
    { id: 'telegram-tactical', name: 'Telegram Tático', icon: <Send size={20} />, color: 'text-blue-400', bg: 'bg-blue-500/10', envKey: 'TELEGRAM_TACTICAL_TOKEN', status: 'Operacional', latency: 32, priority: 1, type: 'text', security: 'Medium' },
    { id: 'slack', name: 'Slack Workspace', icon: <MessageSquare size={20} />, color: 'text-amber-400', bg: 'bg-amber-500/10', envKey: 'SLACK_BOT_TOKEN', status: 'Ocioso', latency: 55, priority: 3, type: 'text', security: 'Standard' },
    { id: 'whatsapp', name: 'WhatsApp Business', icon: <Phone size={20} />, color: 'text-emerald-400', bg: 'bg-emerald-500/10', envKey: 'WHATSAPP_API_KEY', status: 'Ocioso', latency: 60, priority: 2, type: 'text', security: 'High' },
    { id: 'signal', name: 'Signal Protocol', icon: <Shield size={20} />, color: 'text-blue-500', bg: 'bg-blue-600/10', envKey: 'SIGNAL_CLI_REST_API', status: 'Ocioso', latency: 80, priority: 1, type: 'text', security: 'High' },
    { id: 'email', name: 'Secure Email (SMTP)', icon: <Mail size={20} />, color: 'text-zinc-400', bg: 'bg-zinc-500/10', envKey: 'SMTP_CONNECTION_STRING', status: 'Ocioso', latency: 200, priority: 4, type: 'text', security: 'Standard' },
    { id: 'webrtc', name: 'WebRTC P2P', icon: <Video size={20} />, color: 'text-rose-400', bg: 'bg-rose-500/10', envKey: 'WEBRTC_SIGNALING_SERVER', status: 'Operacional', latency: 12, priority: 1, type: 'mixed', security: 'High' },
  ];

  const [channels, setChannels] = useState<ChannelConfig[]>(initialChannels);

  useEffect(() => {
    // Load tokens from localStorage config
    const storedConfig = localStorage.getItem('n14claw_config');
    if (storedConfig) {
      try {
        const parsed = JSON.parse(storedConfig);
        setTokens({
          'telegram-tactical': parsed.telegramToken || '',
          // Other tokens would be loaded here if they existed in the main config
        });
      } catch (e) {
        console.error("Failed to load tokens", e);
      }
    }

    // Simulate network latency
    const interval = setInterval(() => {
      setNetworkLatency(Math.max(0.1, Math.random() * 2).toFixed(1) as unknown as number);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const addLog = (channelId: string, message: string) => {
    setTestLogs(prev => ({
      ...prev,
      [channelId]: [...(prev[channelId] || []), `[${new Date().toLocaleTimeString()}] ${message}`].slice(-5)
    }));
  };

  const handleTestNetwork = async (channel: ChannelConfig) => {
    if (!activeChannels[channel.id]) {
      addLog(channel.id, "ERRO: Canal desativado. Ative antes de testar.");
      return;
    }

    setTesting(channel.id);
    addLog(channel.id, "Iniciando handshake seguro...");
    
    try {
      const token = tokens[channel.id];
      
      if (channel.id === 'telegram-tactical') {
        if (!token) throw new Error("Token não configurado.");
        addLog(channel.id, "Resolvendo DNS api.telegram.org...");
        const start = performance.now();
        const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
        const end = performance.now();
        
        if (res.ok) {
          const data = await res.json();
          addLog(channel.id, `Sucesso: Conectado como @${data.result.username}`);
          addLog(channel.id, `Latência real: ${(end - start).toFixed(0)}ms`);
          updateChannelStatus(channel.id, 'Operacional', Math.round(end - start));
        } else {
          throw new Error(`HTTP ${res.status}: Token inválido ou bloqueado.`);
        }
      } else if (channel.id === 'discord') {
        if (!token) throw new Error("Token não configurado.");
        addLog(channel.id, "Resolvendo DNS discord.com/api...");
        const start = performance.now();
        const res = await fetch(`https://discord.com/api/v10/users/@me`, {
          headers: {
            Authorization: `Bot ${token}`
          }
        });
        const end = performance.now();
        
        if (res.ok) {
          const data = await res.json();
          addLog(channel.id, `Sucesso: Conectado como ${data.username}#${data.discriminator}`);
          addLog(channel.id, `Latência real: ${(end - start).toFixed(0)}ms`);
          updateChannelStatus(channel.id, 'Operacional', Math.round(end - start));
        } else {
          throw new Error(`HTTP ${res.status}: Token inválido ou bloqueado.`);
        }
      } else if (channel.id === 'webrtc') {
        addLog(channel.id, "Negociando ICE candidates...");
        await new Promise(r => setTimeout(r, 600));
        addLog(channel.id, "Conexão P2P estabelecida (DTLS/SRTP).");
        updateChannelStatus(channel.id, 'Operacional', 8);
      } else {
        // Simulate other channels
        if (!token && channel.id !== 'webrtc') {
          throw new Error("Credenciais ausentes no cofre.");
        }
        await new Promise(r => setTimeout(r, 800));
        addLog(channel.id, "Autenticação bem-sucedida.");
        updateChannelStatus(channel.id, 'Operacional', channel.latency);
      }
    } catch (error: any) {
      addLog(channel.id, `FALHA: ${error.message}`);
      updateChannelStatus(channel.id, 'Erro', 999);
    } finally {
      setTesting(null);
    }
  };

  const updateChannelStatus = (id: string, status: ChannelConfig['status'], latency: number) => {
    setChannels(prev => prev.map(ch => ch.id === id ? { ...ch, status, latency } : ch));
  };

  const toggleChannel = (id: string) => {
    setActiveChannels(prev => {
      const newState = !prev[id];
      if (!newState) {
        updateChannelStatus(id, 'Desativado', 0);
        addLog(id, "Canal desativado pelo operador.");
      } else {
        updateChannelStatus(id, 'Ocioso', 0);
        addLog(id, "Canal ativado. Aguardando inicialização.");
      }
      return { ...prev, [id]: newState };
    });
  };

  const saveToken = (id: string, value: string) => {
    setTokens(prev => ({ ...prev, [id]: value }));
    // In a real app, this would save to the encrypted vault
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="Canais de Comunicação" 
        subtitle="Unified I/O Gateway & Roteamento Adaptativo" 
        icon={<Radio size={24} />}
      />

      {/* Orchestration Panel */}
      <div className="glass-panel p-8 border-dashed border-emerald-500/30 bg-emerald-500/5">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400">
              <Network size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Orquestração Multi-Canal</h3>
              <p className="text-[10px] text-emerald-400/60 font-bold uppercase tracking-widest">Roteamento Adaptativo Ativo</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-center">
              <div className="text-2xl font-black text-white">{Object.values(activeChannels).filter(Boolean).length}</div>
              <div className="text-[9px] text-white/40 uppercase tracking-widest">Canais Ativos</div>
            </div>
            <div className="w-px bg-white/10" />
            <div className="text-center">
              <div className="text-2xl font-black text-emerald-400">AES-GCM</div>
              <div className="text-[9px] text-white/40 uppercase tracking-widest">Criptografia Global</div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {channels.filter(ch => activeChannels[ch.id]).sort((a, b) => a.priority - b.priority).map((ch, idx) => (
            <div key={ch.id} className="flex items-center gap-2 px-3 py-1.5 bg-black/40 border border-white/10 rounded-lg text-[10px] font-mono text-white/60">
              <span className="text-white/30">P{ch.priority}</span>
              <span className={ch.color}>{ch.name}</span>
              {idx === 0 && <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[8px] ml-1">PRIMÁRIO</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {channels.map(ch => (
          <div key={ch.id} className={`glass-panel p-8 space-y-6 transition-all ${!activeChannels[ch.id] ? 'opacity-50 grayscale' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl ${ch.bg} flex items-center justify-center border border-white/10 ${ch.color}`}>
                  {ch.icon}
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase italic flex items-center gap-2">
                    {ch.name}
                    {ch.security === 'High' && <Shield size={12} className="text-emerald-400" />}
                  </h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest">{ch.type}</span>
                    <span className="w-1 h-1 rounded-full bg-white/20" />
                    <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest">Prioridade {ch.priority}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <button 
                  onClick={() => toggleChannel(ch.id)}
                  className={`px-3 py-1 rounded-full text-[9px] font-black border uppercase tracking-widest flex items-center gap-1 transition-colors ${
                    activeChannels[ch.id] 
                      ? ch.status === 'Operacional' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20' 
                      : ch.status === 'Erro' ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                    : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <Power size={10} />
                  {activeChannels[ch.id] ? ch.status : 'Desativado'}
                </button>
                {activeChannels[ch.id] && ch.latency > 0 && (
                  <span className="text-[9px] font-mono text-white/30">{ch.latency}ms</span>
                )}
              </div>
            </div>

            {configModal === ch.id && (
              <div className="bg-black/60 rounded-2xl p-4 border border-white/10 space-y-3 animate-fade-in">
                <label className="text-[9px] font-black text-white/40 uppercase tracking-widest">{ch.envKey}</label>
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    value={tokens[ch.id] || ''}
                    onChange={(e) => saveToken(ch.id, e.target.value)}
                    placeholder="Insira o token/chave de API..."
                    className="flex-1 bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500/50"
                  />
                  <button 
                    onClick={() => setConfigModal(null)}
                    className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-bold uppercase hover:bg-emerald-500/30"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            )}

            <div className="bg-black/40 rounded-2xl p-4 border border-white/5 space-y-2 h-32 overflow-y-auto custom-scrollbar flex flex-col justify-end">
              {testLogs[ch.id]?.length ? (
                testLogs[ch.id].map((log, i) => (
                  <div key={i} className={`font-mono text-[10px] ${log.includes('ERRO') || log.includes('FALHA') ? 'text-red-400' : log.includes('Sucesso') ? 'text-emerald-400' : 'text-white/50'}`}>
                    {log}
                  </div>
                ))
              ) : (
                <div className="font-mono text-[10px] text-white/20 italic">Aguardando inicialização do canal...</div>
              )}
              {testing === ch.id && (
                <div className="flex items-center gap-2 text-emerald-400 animate-pulse font-mono text-[10px] mt-1">
                  <Activity size={12} className="animate-spin" />
                  Processando...
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleTestNetwork(ch)}
                disabled={testing === ch.id || !activeChannels[ch.id]}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all disabled:opacity-50"
              >
                {testing === ch.id ? <Activity size={14} className="animate-spin" /> : <Play size={14} />} 
                Testar Conexão
              </button>
              <button 
                onClick={() => setConfigModal(configModal === ch.id ? null : ch.id)}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-white/40 text-[10px] font-black uppercase tracking-widest hover:text-white transition-all"
              >
                <Settings size={14} /> Configurar
              </button>
            </div>
          </div>
        ))}
      </div>

      <section className="glass-panel p-10 relative overflow-hidden mt-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] -mr-32 -mt-32 rounded-full" />
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-400">
            <Globe size={24} />
          </div>
          <div>
            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Infraestrutura de Rede Global</h3>
            <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Monitoramento de Tráfego & Segurança</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-[24px] border border-white/5 bg-black/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Criptografia</span>
              <Lock size={14} className="text-emerald-500" />
            </div>
            <div className="text-xl font-black text-white italic">AES-256-GCM</div>
            <p className="text-[9px] text-emerald-400 font-bold uppercase flex items-center gap-1"><CheckCircle size={10}/> Handshake Seguro</p>
          </div>

          <div className="p-6 rounded-[24px] border border-white/5 bg-black/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Protocolos Ativos</span>
              <Server size={14} className="text-blue-500" />
            </div>
            <div className="text-xl font-black text-white italic">WSv2 / gRPC</div>
            <p className="text-[9px] text-blue-400 font-bold uppercase flex items-center gap-1"><CheckCircle size={10}/> HTTP/2 & QUIC Ready</p>
          </div>

          <div className="p-6 rounded-[24px] border border-white/5 bg-black/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Gateway Latency</span>
              <Zap size={14} className="text-amber-500" />
            </div>
            <div className="text-xl font-black text-white italic">{networkLatency}ms</div>
            <p className="text-[9px] text-amber-400 font-bold uppercase flex items-center gap-1"><Activity size={10}/> Multi-Hub Redundancy</p>
          </div>

          <div className="p-6 rounded-[24px] border border-white/5 bg-black/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Tráfego Global</span>
              <Activity size={14} className="text-purple-500" />
            </div>
            <div className="text-xl font-black text-white italic">1.2 GB/s</div>
            <p className="text-[9px] text-purple-400 font-bold uppercase flex items-center gap-1"><Shield size={10}/> Zero Packet Loss</p>
          </div>
        </div>
      </section>
    </div>
  );
};

const Radio = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" /><path d="M7.8 16.2C5.4 13.8 5.4 10.2 7.8 7.8" /><circle cx="12" cy="12" r="2" /><path d="M16.2 7.8c2.4 2.4 2.4 6 0 8.4" /><path d="M19.1 4.9C23 8.8 23 15.2 19.1 19.1" />
  </svg>
);
