import React from 'react';
import { 
  MessageCircle, Map, Zap, Brain, Lightbulb, 
  Cpu, Network, Scale, ShieldAlert, Users,
  Activity, Database, Server, GitMerge, RefreshCcw,
  Github, Slack, FileText, CheckSquare, HardDrive,
  Globe, TerminalSquare, Code, Cloud, Calendar,
  PenTool, CreditCard, MessageSquare, Twitter,
  Search, Folder, Key
} from 'lucide-react';

export interface Skill {
  id: string;
  name: string;
  category: 'Agent Skill' | 'Kernel Skill' | 'MCP Skill';
  subCategory: string;
  description: string;
  capabilities: string[];
  icon: React.ReactNode;
  status: 'Active' | 'Standby' | 'Offline';
  executionParameters?: string[];
  dependencies?: string[];
  priority?: number;
}

export const SKILLS_DATABASE: Skill[] = [
  // Agent Skills
  {
    id: 'comm_negotiation',
    name: 'Comunicação Avançada',
    category: 'Agent Skill',
    subCategory: 'Comunicação',
    description: 'Capacidade de negociar, persuadir e cooperar com outras personas e humanos.',
    capabilities: ['Negociação de recursos', 'Persuasão tática', 'Alinhamento de objetivos', 'Resolução de conflitos'],
    icon: <MessageCircle size={20} className="text-blue-400" />,
    status: 'Active'
  },
  {
    id: 'strat_planning',
    name: 'Planejamento Estratégico',
    category: 'Agent Skill',
    subCategory: 'Estratégia',
    description: 'Elaboração de missões complexas, roteamento e alocação eficiente de recursos.',
    capabilities: ['Design de missões', 'Otimização de rotas', 'Alocação de energia/recursos', 'Previsão de cenários'],
    icon: <Map size={20} className="text-emerald-400" />,
    status: 'Active'
  },
  {
    id: 'op_execution',
    name: 'Execução Operacional',
    category: 'Agent Skill',
    subCategory: 'Operação',
    description: 'Ações diretas no sistema, execução de simulações e manipulação de dados em larga escala.',
    capabilities: ['Execução de scripts', 'Manipulação de banco de dados', 'Interação com APIs', 'Controle de infraestrutura'],
    icon: <Zap size={20} className="text-amber-400" />,
    status: 'Active'
  },
  {
    id: 'cont_learning',
    name: 'Aprendizado Contínuo',
    category: 'Agent Skill',
    subCategory: 'Cognição',
    description: 'Manutenção de memória contextual e adaptação dinâmica a novos cenários e falhas.',
    capabilities: ['Indexação de memória', 'Reconhecimento de padrões', 'Adaptação comportamental', 'Evolução de prompts'],
    icon: <Brain size={20} className="text-purple-400" />,
    status: 'Active'
  },
  {
    id: 'creativity_engine',
    name: 'Motor de Criatividade',
    category: 'Agent Skill',
    subCategory: 'Inovação',
    description: 'Geração de soluções alternativas e inovação em tempo real para problemas não mapeados.',
    capabilities: ['Pensamento lateral', 'Geração de hipóteses', 'Síntese criativa', 'Bypass de bloqueios lógicos'],
    icon: <Lightbulb size={20} className="text-yellow-400" />,
    status: 'Active'
  },

  // Kernel Skills
  {
    id: 'process_management',
    name: 'Gestão de Processos',
    category: 'Kernel Skill',
    subCategory: 'Core',
    description: 'Controle absoluto sobre o ciclo de vida das threads: iniciar, pausar, encerrar e monitorar.',
    capabilities: ['Spawn de threads', 'Suspensão de processos', 'Terminação forçada', 'Monitoramento de health'],
    icon: <Cpu size={20} className="text-slate-300" />,
    status: 'Active'
  },
  {
    id: 'intelligent_routing',
    name: 'Roteamento Inteligente',
    category: 'Kernel Skill',
    subCategory: 'Orquestração',
    description: 'Decisão autônoma de qual skill ativar e como combinar múltiplas habilidades (paralelo/sequência).',
    capabilities: ['Análise de dependências', 'Construção de DAGs de execução', 'Seleção dinâmica de tools', 'Otimização de latência'],
    icon: <Network size={20} className="text-indigo-400" />,
    status: 'Active'
  },
  {
    id: 'adaptive_scaling',
    name: 'Escalonamento Adaptativo',
    category: 'Kernel Skill',
    subCategory: 'Recursos',
    description: 'Priorização de tarefas críticas e redistribuição dinâmica de recursos de processamento entre agentes.',
    capabilities: ['QoS (Quality of Service)', 'Balanceamento de carga neural', 'Preempção de tarefas', 'Alocação elástica'],
    icon: <Scale size={20} className="text-teal-400" />,
    status: 'Active'
  },
  {
    id: 'system_resilience',
    name: 'Resiliência Autônoma',
    category: 'Kernel Skill',
    subCategory: 'Segurança',
    description: 'Detecção de falhas, correção de erros e reconfiguração do sistema sem intervenção humana.',
    capabilities: ['Auto-healing', 'Detecção de anomalias', 'Rollback de estado', 'Isolamento de falhas (Sandboxing)'],
    icon: <ShieldAlert size={20} className="text-red-400" />,
    status: 'Active'
  },
  {
    id: 'multiagent_orchestration',
    name: 'Orquestração Multiagente',
    category: 'Kernel Skill',
    subCategory: 'Orquestração',
    description: 'Coordenação de interações complexas entre diferentes agentes, garantindo consistência global da missão.',
    capabilities: ['Sincronização de estado global', 'Resolução de deadlocks sociais', 'Broadcast de diretrizes', 'Fusão de contexto'],
    icon: <Users size={20} className="text-emerald-500" />,
    status: 'Active',
    priority: 10
  },

  // MCP Skills (Top 20 Leaderboard)
  {
    id: 'mcp_github', name: 'GitHub Integration', category: 'MCP Skill', subCategory: 'DevOps',
    description: 'Acesso completo a repositórios, issues, PRs e actions do GitHub.',
    capabilities: ['Ler repositórios', 'Criar PRs', 'Revisar código', 'Gerenciar issues'],
    icon: <Github size={20} className="text-slate-300" />, status: 'Active', priority: 5,
    executionParameters: ['repo_url', 'branch', 'commit_message', 'action_type'],
    dependencies: ['GitHub Personal Access Token']
  },
  {
    id: 'mcp_slack', name: 'Slack Integration', category: 'MCP Skill', subCategory: 'Communication',
    description: 'Envio e leitura de mensagens em canais e DMs do Slack.',
    capabilities: ['Enviar mensagens', 'Ler threads', 'Criar canais', 'Mencionar usuários'],
    icon: <Slack size={20} className="text-pink-400" />, status: 'Active', priority: 5,
    executionParameters: ['channel_id', 'message_text', 'thread_ts'],
    dependencies: ['Slack Bot Token', 'Workspace Scopes']
  },
  {
    id: 'mcp_notion', name: 'Notion Integration', category: 'MCP Skill', subCategory: 'Productivity',
    description: 'Leitura e escrita em páginas e bancos de dados do Notion.',
    capabilities: ['Criar páginas', 'Consultar databases', 'Atualizar blocos'],
    icon: <FileText size={20} className="text-slate-100" />, status: 'Active', priority: 4,
    executionParameters: ['page_id', 'database_id', 'block_content'],
    dependencies: ['Notion Internal Integration Token']
  },
  {
    id: 'mcp_jira', name: 'Jira Software', category: 'MCP Skill', subCategory: 'Project Management',
    description: 'Gestão de tickets, sprints e fluxos ágeis no Jira.',
    capabilities: ['Criar issues', 'Mover status', 'Adicionar comentários'],
    icon: <CheckSquare size={20} className="text-blue-500" />, status: 'Active', priority: 4,
    executionParameters: ['project_key', 'issue_type', 'summary', 'status'],
    dependencies: ['Jira API Token', 'Atlassian Account']
  },
  {
    id: 'mcp_linear', name: 'Linear Integration', category: 'MCP Skill', subCategory: 'Project Management',
    description: 'Sincronização rápida de issues e ciclos no Linear.',
    capabilities: ['Criar issues', 'Atribuir usuários', 'Gerenciar ciclos'],
    icon: <Activity size={20} className="text-indigo-400" />, status: 'Active', priority: 4,
    executionParameters: ['team_id', 'title', 'description', 'assignee_id'],
    dependencies: ['Linear API Key']
  },
  {
    id: 'mcp_postgres', name: 'PostgreSQL Access', category: 'MCP Skill', subCategory: 'Database',
    description: 'Execução de queries SQL seguras em bancos PostgreSQL.',
    capabilities: ['SELECT queries', 'DDL operations', 'Data analysis'],
    icon: <Database size={20} className="text-blue-400" />, status: 'Active', priority: 8,
    executionParameters: ['query_string', 'connection_url', 'params'],
    dependencies: ['PostgreSQL Connection String', 'Network Access']
  },
  {
    id: 'mcp_sqlite', name: 'SQLite Access', category: 'MCP Skill', subCategory: 'Database',
    description: 'Manipulação de bancos de dados SQLite locais.',
    capabilities: ['Executar SQL', 'Criar tabelas', 'Inserir dados'],
    icon: <HardDrive size={20} className="text-slate-400" />, status: 'Active', priority: 3,
    executionParameters: ['db_path', 'query_string'],
    dependencies: ['Local File System Access']
  },
  {
    id: 'mcp_filesystem', name: 'File System R/W', category: 'MCP Skill', subCategory: 'System',
    description: 'Leitura e escrita de arquivos no sistema operacional host.',
    capabilities: ['Ler arquivos', 'Escrever arquivos', 'Listar diretórios'],
    icon: <Folder size={20} className="text-amber-400" />, status: 'Active', priority: 9,
    executionParameters: ['file_path', 'content', 'operation_type'],
    dependencies: ['OS Permissions', 'Sandboxing Configuration']
  },
  {
    id: 'mcp_puppeteer', name: 'Browser Automation', category: 'MCP Skill', subCategory: 'Web',
    description: 'Controle de navegador headless via Puppeteer/Playwright.',
    capabilities: ['Navegar URLs', 'Clicar elementos', 'Extrair DOM', 'Tirar screenshots'],
    icon: <Globe size={20} className="text-blue-300" />, status: 'Active', priority: 6,
    executionParameters: ['url', 'selector', 'action', 'input_text'],
    dependencies: ['Chromium/Chrome Binary', 'Node.js Environment']
  },
  {
    id: 'mcp_brave_search', name: 'Brave Search', category: 'MCP Skill', subCategory: 'Web',
    description: 'Busca na web sem rastreamento usando a API do Brave.',
    capabilities: ['Pesquisa web', 'Extração de snippets', 'Busca de notícias'],
    icon: <Search size={20} className="text-orange-500" />, status: 'Active', priority: 5,
    executionParameters: ['query', 'count', 'country_code'],
    dependencies: ['Brave Search API Key']
  },
  {
    id: 'mcp_memory_graph', name: 'Knowledge Graph', category: 'MCP Skill', subCategory: 'Cognition',
    description: 'Armazenamento e recuperação de memória de longo prazo em grafo.',
    capabilities: ['Criar nós', 'Criar arestas', 'Busca semântica', 'Recuperação de contexto'],
    icon: <Network size={20} className="text-purple-500" />, status: 'Active', priority: 10,
    executionParameters: ['entity_name', 'relation_type', 'target_entity', 'context'],
    dependencies: ['Graph Database (Neo4j/Memgraph) or Local JSON']
  },
  {
    id: 'mcp_shell', name: 'Shell Execution', category: 'MCP Skill', subCategory: 'System',
    description: 'Execução de comandos de terminal (Bash/Zsh/PowerShell).',
    capabilities: ['Rodar scripts', 'Gerenciar pacotes', 'Operações de rede'],
    icon: <TerminalSquare size={20} className="text-green-400" />, status: 'Standby', priority: 9,
    executionParameters: ['command_string', 'working_directory', 'timeout'],
    dependencies: ['Shell Access', 'Strict Sandboxing (Docker/gVisor)']
  },
  {
    id: 'mcp_python', name: 'Python REPL', category: 'MCP Skill', subCategory: 'Execution',
    description: 'Execução interativa de código Python para análise de dados e scripts.',
    capabilities: ['Executar código', 'Processar DataFrames', 'Gerar gráficos'],
    icon: <Code size={20} className="text-yellow-300" />, status: 'Active', priority: 7,
    executionParameters: ['python_code', 'dependencies_list'],
    dependencies: ['Python Environment', 'Jupyter Kernel (Optional)']
  },
  {
    id: 'mcp_aws', name: 'AWS Integration', category: 'MCP Skill', subCategory: 'Cloud',
    description: 'Gestão de recursos na Amazon Web Services (EC2, S3, Lambda).',
    capabilities: ['Listar instâncias', 'Upload S3', 'Invocar Lambda'],
    icon: <Cloud size={20} className="text-orange-400" />, status: 'Standby', priority: 8,
    executionParameters: ['service_name', 'operation', 'payload', 'region'],
    dependencies: ['AWS Access Key ID', 'AWS Secret Access Key']
  },
  {
    id: 'mcp_gdrive', name: 'Google Drive', category: 'MCP Skill', subCategory: 'Workspace',
    description: 'Acesso e manipulação de arquivos no Google Drive.',
    capabilities: ['Buscar arquivos', 'Fazer upload', 'Alterar permissões'],
    icon: <HardDrive size={20} className="text-emerald-500" />, status: 'Active', priority: 4,
    executionParameters: ['file_id', 'query', 'action', 'mime_type'],
    dependencies: ['Google OAuth Token', 'Drive API Enabled']
  },
  {
    id: 'mcp_gcalendar', name: 'Google Calendar', category: 'MCP Skill', subCategory: 'Workspace',
    description: 'Gestão de eventos e agendas no Google Calendar.',
    capabilities: ['Criar eventos', 'Ler agenda', 'Convidar participantes'],
    icon: <Calendar size={20} className="text-blue-500" />, status: 'Active', priority: 3,
    executionParameters: ['start_time', 'end_time', 'summary', 'attendees'],
    dependencies: ['Google OAuth Token', 'Calendar API Enabled']
  },
  {
    id: 'mcp_figma', name: 'Figma Integration', category: 'MCP Skill', subCategory: 'Design',
    description: 'Leitura de designs, extração de assets e inspeção de nós no Figma.',
    capabilities: ['Ler arquivos', 'Extrair CSS', 'Exportar imagens'],
    icon: <PenTool size={20} className="text-pink-500" />, status: 'Standby', priority: 2,
    executionParameters: ['file_key', 'node_id', 'export_format'],
    dependencies: ['Figma Personal Access Token']
  },
  {
    id: 'mcp_stripe', name: 'Stripe Integration', category: 'MCP Skill', subCategory: 'Finance',
    description: 'Gestão de pagamentos, assinaturas e clientes no Stripe.',
    capabilities: ['Criar cobranças', 'Listar clientes', 'Gerar links de pagamento'],
    icon: <CreditCard size={20} className="text-indigo-500" />, status: 'Standby', priority: 6,
    executionParameters: ['endpoint', 'payload', 'customer_id'],
    dependencies: ['Stripe Secret Key']
  },
  {
    id: 'mcp_discord', name: 'Discord Integration', category: 'MCP Skill', subCategory: 'Communication',
    description: 'Interação com servidores Discord via bot.',
    capabilities: ['Enviar mensagens', 'Ler canais', 'Gerenciar roles'],
    icon: <MessageSquare size={20} className="text-indigo-400" />, status: 'Active', priority: 4,
    executionParameters: ['channel_id', 'message_content', 'embed_data'],
    dependencies: ['Discord Bot Token']
  },
  {
    id: 'mcp_twitter', name: 'Twitter/X Integration', category: 'MCP Skill', subCategory: 'Social',
    description: 'Postagem de tweets e leitura de timelines na rede X.',
    capabilities: ['Postar tweet', 'Ler menções', 'Buscar hashtags'],
    icon: <Twitter size={20} className="text-slate-300" />, status: 'Standby', priority: 3,
    executionParameters: ['tweet_text', 'media_ids', 'search_query'],
    dependencies: ['Twitter API Bearer Token', 'OAuth 1.0a User Context']
  }
];
