import React from 'react';
import { 
  LayoutDashboard, Terminal, Radio, Zap, Play, 
  MessageSquare, Search, Brain, Puzzle, Users, 
  Wrench, Binary, BookOpen, Shield, Clock, 
  Lock, Settings, Power, ChevronLeft, ChevronRight,
  Network, Server
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from './UI';

interface NavItemProps {
  active: boolean;
  collapsed?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

import { Tooltip } from './UI';

const NavItem: React.FC<NavItemProps> = ({ active, collapsed, onClick, icon, label }) => (
  <Tooltip content={label}>
    <button
      onClick={onClick}
      className={cn(
        "w-full group flex items-center py-3 rounded-xl transition-all duration-300 relative overflow-hidden",
        collapsed ? "justify-center" : "gap-4 px-4",
        active ? "bg-emerald-500/10 text-white" : "text-white/40 hover:bg-white/5 hover:text-white/80"
      )}
    >
      {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]" />}
      <div className={cn("transition-all duration-300", active ? "scale-110 text-emerald-400" : "group-hover:translate-x-1")}>
        {icon}
      </div>
      {!collapsed && <span className="font-bold text-[10px] uppercase tracking-widest">{label}</span>}
    </button>
  </Tooltip>
);

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (v: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  status: any;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed, setIsCollapsed, activeTab, setActiveTab, status, onLogout
}) => {
  const sections = [
    {
      title: 'Missões e Operações',
      items: [
        { id: 'dashboard', label: 'Painel Principal', icon: <LayoutDashboard size={18} /> },
        { id: 'workflows', label: 'Mission Control', icon: <Play size={18} /> },
        { id: 'cron', label: 'Cron Jobs', icon: <Clock size={18} /> },
      ]
    },
    {
      title: 'Agentes e Almas',
      items: [
        { id: 'souls', label: 'Matriz de Almas', icon: <Users size={18} /> },
        { id: 'ecosystem', label: 'Ecossistema', icon: <Network size={18} /> },
      ]
    },
    {
      title: 'Interação e Análise',
      items: [
        { id: 'chat', label: 'Chat Neural', icon: <MessageSquare size={18} /> },
        { id: 'analyst', label: 'Analista Neural', icon: <Search size={18} /> },
        { id: 'cfr', label: 'Auditoria Cognitiva', icon: <Brain size={18} /> },
        { id: 'channels', label: 'Canais de Comunicação', icon: <Radio size={18} /> },
        { id: 'console', label: 'Console do Sistema', icon: <Terminal size={18} /> },
      ]
    },
    {
      title: 'Ferramentas',
      items: [
        { id: 'skills', label: 'Skills do Agente', icon: <Puzzle size={18} /> },
        { id: 'mcp-servers', label: 'MCP Servers', icon: <Server size={18} /> },
        { id: 'tools', label: 'Catálogo de Tools', icon: <Wrench size={18} /> },
      ]
    },
    {
      title: 'Sistema',
      items: [
        { id: 'lab', label: 'Laboratório de Scripts', icon: <Binary size={18} /> },
        { id: 'scriptorium', label: 'Biblioteca de Scripts', icon: <BookOpen size={18} /> },
        { id: 'governance', label: 'Governança', icon: <Shield size={18} /> },
        { id: 'security', label: 'Fila HITL', icon: <Lock size={18} /> },
        { id: 'settings', label: 'Configuração', icon: <Settings size={18} /> },
      ]
    }
  ];

  return (
    <nav className={cn(
      "shrink-0 border-r border-white/5 bg-[#080808] flex flex-col transition-all duration-500 ease-in-out z-50",
      isCollapsed ? "w-20" : "w-72",
      "fixed inset-y-0 left-0 md:relative md:translate-x-0",
      isCollapsed ? "-translate-x-full md:translate-x-0" : "translate-x-0"
    )}>
      <div className="p-6 flex items-center justify-between border-b border-white/5 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
            <Zap className="text-emerald-400" size={20} />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="text-sm font-black text-white italic tracking-tighter uppercase leading-none">N14Claw</h1>
              <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-[0.2em] mt-1">Kernel v2.5</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg bg-white/5 text-white/40 hover:text-white transition-colors"
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            {!isCollapsed && (
              <h3 className="px-4 mb-2 text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">
                {section.title}
              </h3>
            )}
            {section.items.map(item => (
              <NavItem 
                key={item.id}
                active={activeTab === item.id}
                collapsed={isCollapsed}
                onClick={() => setActiveTab(item.id)}
                icon={item.icon}
                label={item.label}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-white/5 bg-black/20">
        <NavItem 
          active={false}
          collapsed={isCollapsed}
          onClick={onLogout}
          icon={<Power size={18} />}
          label="Encerrar Sessão"
        />
        {!isCollapsed && (
          <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/5">
            <div className="flex justify-between text-[9px] font-bold text-white/40 mb-2">
              <span>KERNEL_LOAD</span>
              <span className="text-emerald-400">42%</span>
            </div>
            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '42%' }}
                className="h-full bg-emerald-500"
              />
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
