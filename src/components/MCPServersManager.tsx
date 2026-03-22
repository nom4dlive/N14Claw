import React, { useState, useEffect } from 'react';
import { SectionHeader } from './UI';
import { Server, Search, Plus, Loader2, Globe, Star, Download, CheckCircle, Database, MessageSquare, Code, Folder, Cloud, Zap, Filter, SlidersHorizontal, DownloadCloud, Play, Pause, RefreshCcw } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { GEMINI_MODELS } from '../constants';

interface MCPCategory {
  id: string;
  name: string;
  description: string;
  serverCount: number;
  icon: React.ReactNode;
}

interface MCPServer {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  author: string;
  stars: number;
  status: 'Installed' | 'Available' | 'Running' | 'Stopped';
}

const INITIAL_CATEGORIES: MCPCategory[] = [
  { id: 'database', name: 'Databases', description: 'Conectores para bancos de dados SQL e NoSQL.', serverCount: 45, icon: <Database size={20} className="text-blue-400" /> },
  { id: 'communication', name: 'Communication', description: 'Integrações com Slack, Discord, Email, etc.', serverCount: 32, icon: <MessageSquare size={20} className="text-pink-400" /> },
  { id: 'devtools', name: 'Developer Tools', description: 'Ferramentas de CI/CD, Git, e análise de código.', serverCount: 78, icon: <Code size={20} className="text-emerald-400" /> },
  { id: 'filesystem', name: 'File System', description: 'Manipulação de arquivos e diretórios locais/remotos.', serverCount: 15, icon: <Folder size={20} className="text-amber-400" /> },
  { id: 'cloud', name: 'Cloud Services', description: 'Integrações com AWS, GCP, Azure.', serverCount: 56, icon: <Cloud size={20} className="text-sky-400" /> },
];

const INITIAL_SERVERS: MCPServer[] = [
  { id: 'srv_postgres', name: 'mcp-postgres', categoryId: 'database', description: 'Servidor MCP oficial para PostgreSQL com suporte a read/write.', author: 'mcp-community', stars: 1240, status: 'Installed' },
  { id: 'srv_slack', name: 'slack-mcp-server', categoryId: 'communication', description: 'Envio e leitura de mensagens no Slack via MCP.', author: 'slackhq', stars: 890, status: 'Installed' },
  { id: 'srv_github', name: 'github-mcp', categoryId: 'devtools', description: 'Integração completa com a API do GitHub.', author: 'github', stars: 2100, status: 'Installed' },
  { id: 'srv_sqlite', name: 'sqlite-mcp', categoryId: 'database', description: 'Acesso rápido a bancos SQLite locais.', author: 'mcp-community', stars: 450, status: 'Available' },
  { id: 'srv_aws', name: 'aws-mcp-core', categoryId: 'cloud', description: 'Gestão de instâncias EC2 e buckets S3.', author: 'aws-labs', stars: 1500, status: 'Available' },
];

export const MCPServersManager: React.FC = () => {
  const [categories, setCategories] = useState<MCPCategory[]>(INITIAL_CATEGORIES);
  const [servers, setServers] = useState<MCPServer[]>(INITIAL_SERVERS);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isSearchingMarket, setIsSearchingMarket] = useState(false);
  const [marketQuery, setMarketQuery] = useState('');
  const [marketResults, setMarketResults] = useState<MCPServer[]>([]);
  const [sortBy, setSortBy] = useState('relevance');
  const [compatibility, setCompatibility] = useState('all');

  const filteredServers = servers.filter(s => {
    const matchesCategory = activeCategory === 'all' || s.categoryId === activeCategory;
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const installServer = (id: string) => {
    setServers(prev => prev.map(s => s.id === id ? { ...s, status: 'Installed' } : s));
  };

  const searchMarket = async () => {
    if (!marketQuery) return;
    setIsSearchingMarket(true);
    setMarketResults([]);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
      Você é a API de busca avançada do MCP Market (mcpmarket.com/categories).
      O usuário buscou por: "${marketQuery}".
      Filtros aplicados -> Ordenação: ${sortBy}, Compatibilidade: ${compatibility}.
      
      Se a busca parecer uma nova CATEGORIA (ex: "Finance", "Healthcare"), crie uma categoria e servidores de exemplo.
      Se for um SERVIDOR específico, crie o servidor e associe a uma categoria existente.
      
      Retorne APENAS um JSON válido com a estrutura:
      {
        "newCategory": {
          "id": "cat_id",
          "name": "Nome da Categoria",
          "description": "Descrição da categoria",
          "serverCount": 12
        },
        "newServers": [
          {
            "id": "srv_id_1",
            "name": "nome-do-servidor",
            "categoryId": "cat_id",
            "description": "Descrição funcional detalhada do servidor MCP",
            "author": "nome-do-autor",
            "stars": 150,
            "status": "Available"
          }
        ]
      }
      Retorne entre 2 e 4 servidores no array "newServers".
      Se não precisar criar categoria, deixe "newCategory" como null e use um categoryId existente (database, communication, devtools, filesystem, cloud) nos servidores.
      `;

      const response = await ai.models.generateContent({
        model: GEMINI_MODELS.CORE,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const data = JSON.parse(response.text || '{}');
      
      if (data.newCategory && data.newCategory.id) {
        if (!categories.find(c => c.id === data.newCategory.id)) {
          setCategories(prev => [...prev, { ...data.newCategory, icon: <Zap size={20} className="text-yellow-400" /> }]);
        }
      }

      if (data.newServers && Array.isArray(data.newServers)) {
        setMarketResults(data.newServers);
      }
      
    } catch (error) {
      console.error("MCP Market Search Error:", error);
    } finally {
      setIsSearchingMarket(false);
    }
  };

  const importServer = (server: MCPServer) => {
    if (!servers.find(s => s.id === server.id)) {
      setServers(prev => [server, ...prev]);
    }
    setMarketResults(prev => prev.filter(s => s.id !== server.id));
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <SectionHeader 
        title="MCP Servers & Categories" 
        subtitle="Integração direta com MCP Market (Model Context Protocol)" 
        icon={<Server size={24} />}
      />

      {/* Market Search Panel */}
      <div className="glass-panel p-8 border border-white/5 bg-gradient-to-br from-teal-900/20 to-transparent">
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-teal-500/20 rounded-xl text-teal-400">
              <Globe size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white uppercase tracking-tight">MCP Market Explorer</h3>
              <p className="text-xs text-white/40 uppercase tracking-widest font-mono">Pesquisa Avançada & Importação</p>
            </div>
          </div>
          <div className="flex flex-col w-full md:w-2/3 gap-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={marketQuery}
                onChange={(e) => setMarketQuery(e.target.value)}
                placeholder="Ex: 'Finance', 'MongoDB', 'Zendesk'..."
                className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500/50 transition-all"
                onKeyDown={(e) => e.key === 'Enter' && searchMarket()}
              />
              <button
                onClick={searchMarket}
                disabled={isSearchingMarket || !marketQuery}
                className="bg-teal-500 text-black hover:bg-teal-400 px-6 py-3 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50 shadow-lg shadow-teal-500/20"
              >
                {isSearchingMarket ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                <span className="text-sm font-bold uppercase tracking-widest">Buscar</span>
              </button>
            </div>
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                <Filter size={12} /> Ordenar por:
              </div>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none"
              >
                <option value="relevance">Relevância</option>
                <option value="popularity">Popularidade</option>
                <option value="recent">Mais Recentes</option>
              </select>
              
              <div className="flex items-center gap-2 text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">
                <SlidersHorizontal size={12} /> Compatibilidade:
              </div>
              <select 
                value={compatibility} 
                onChange={(e) => setCompatibility(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[10px] text-white focus:outline-none"
              >
                <option value="all">Todas</option>
                <option value="node">Node.js</option>
                <option value="python">Python</option>
                <option value="docker">Docker</option>
              </select>
            </div>
          </div>
        </div>

        {/* Staged Results */}
        {marketResults.length > 0 && (
          <div className="mt-6 pt-6 border-t border-white/5">
            <h4 className="text-xs font-bold text-teal-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <DownloadCloud size={14} /> Resultados da Busca ({marketResults.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {marketResults.map(res => (
                <div key={res.id} className="bg-black/40 border border-teal-500/20 rounded-xl p-4 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="text-sm font-bold text-white">{res.name}</h5>
                      <span className="text-[9px] font-mono text-teal-400/60 uppercase">
                        {categories.find(c => c.id === res.categoryId)?.name || res.categoryId}
                      </span>
                    </div>
                    <button 
                      onClick={() => importServer(res)}
                      className="bg-teal-500 text-black hover:bg-teal-400 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 transition-colors"
                    >
                      <Plus size={12} /> Importar
                    </button>
                  </div>
                  <p className="text-[10px] text-white/60 mb-3 flex-1">{res.description}</p>
                  <div className="flex items-center gap-4 text-[9px] font-mono text-white/40">
                    <span className="flex items-center gap-1"><Star size={10} className="text-yellow-500" /> {res.stars}</span>
                    <span>Autor: {res.author}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <h4 className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-4 px-2">Categorias MCP</h4>
          <div className="space-y-2">
            <button
              onClick={() => setActiveCategory('all')}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                activeCategory === 'all' ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Globe size={18} className={activeCategory === 'all' ? 'text-white' : 'text-white/40'} />
                <span className={`text-sm font-bold ${activeCategory === 'all' ? 'text-white' : 'text-white/60'}`}>All Categories</span>
              </div>
              <span className="text-[10px] font-mono text-white/40 bg-black/40 px-2 py-0.5 rounded">{servers.length}</span>
            </button>
            
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                  activeCategory === cat.id ? 'bg-white/10 border border-white/20' : 'hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={activeCategory === cat.id ? 'opacity-100' : 'opacity-50'}>{cat.icon}</div>
                  <span className={`text-sm font-bold truncate max-w-[120px] text-left ${activeCategory === cat.id ? 'text-white' : 'text-white/60'}`}>{cat.name}</span>
                </div>
                <span className="text-[10px] font-mono text-white/40 bg-black/40 px-2 py-0.5 rounded">
                  {servers.filter(s => s.categoryId === cat.id).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Servers List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar servidores instalados ou disponíveis..."
                className="w-full bg-black/40 border border-white/5 rounded-2xl pl-12 pr-6 py-4 text-sm text-white focus:outline-none focus:border-teal-500/50 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredServers.map(server => {
              const category = categories.find(c => c.id === server.categoryId);
              return (
                <div key={server.id} className="glass-panel p-6 flex flex-col hover:border-white/20 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-black/40 rounded-lg border border-white/5">
                        <Server size={20} className="text-teal-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white">{server.name}</h4>
                        <div className="text-[10px] font-mono text-white/40 mt-0.5">by {server.author}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-500/10 text-amber-400 px-2 py-1 rounded text-[10px] font-bold">
                      <Star size={10} className="fill-amber-400" />
                      {server.stars.toLocaleString()}
                    </div>
                  </div>
                  
                  <p className="text-xs text-white/60 mb-6 flex-1">{server.description}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-white/30 bg-white/5 px-2 py-1 rounded">
                      {category?.name || 'Unknown'}
                    </span>
                    
                    {server.status === 'Installed' || server.status === 'Stopped' ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => setServers(prev => prev.map(s => s.id === server.id ? { ...s, status: 'Running' } : s))} className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500/20">
                          <Play size={14} />
                        </button>
                        <span className="text-[10px] font-mono text-white/40">{server.status}</span>
                      </div>
                    ) : server.status === 'Running' ? (
                      <div className="flex items-center gap-2">
                        <button onClick={() => setServers(prev => prev.map(s => s.id === server.id ? { ...s, status: 'Stopped' } : s))} className="p-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20">
                          <Pause size={14} />
                        </button>
                        <button onClick={() => setServers(prev => prev.map(s => s.id === server.id ? { ...s, status: 'Running' } : s))} className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20">
                          <RefreshCcw size={14} />
                        </button>
                        <span className="text-[10px] font-mono text-emerald-400">Running</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => installServer(server.id)}
                        className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors"
                      >
                        <Download size={14} />
                        Instalar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            
            {filteredServers.length === 0 && (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-white/20 border border-dashed border-white/10 rounded-2xl">
                <Server size={32} className="mb-4 opacity-50" />
                <p className="text-sm">Nenhum servidor encontrado nesta categoria.</p>
                <p className="text-xs mt-2">Use o MCP Market Explorer acima para buscar novos servidores.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
