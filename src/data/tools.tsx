import React from 'react';
import { 
  Mail, Calendar, HardDrive, FileText, Table, Presentation, 
  Video, MessageSquare, StickyNote, FormInput, Globe, 
  Map, MapPin, Youtube, Eye, Languages, Mic, Volume2, 
  BrainCircuit, Database, Server, BarChart, Flame, Sparkles,
  Search, TerminalSquare, Component, GitMerge
} from 'lucide-react';

export interface Tool {
  id: string;
  name: string;
  category: 'Workspace' | 'Google Cloud API' | 'AI & ML' | 'Execution' | 'Other';
  desc: string;
  status: 'Online' | 'Offline' | 'Standby' | 'Online (HITL)';
  icon: React.ReactNode;
  capabilities: string[];
  limitations: string[];
  idealScenarios: string[];
  complexity: 'Low' | 'Medium' | 'High';
}

export const TOOLS_DATABASE: Tool[] = [
  // Google Workspace
  {
    id: 'gmail', name: 'Gmail', category: 'Workspace',
    icon: <Mail size={20} className="text-red-400" />,
    desc: 'Gestão autônoma de emails, leitura, classificação e envio de mensagens.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Ler emails', 'Enviar emails', 'Classificar por prioridade', 'Extrair anexos'],
    limitations: ['Requer permissões OAuth estritas', 'Limites de envio diário'],
    idealScenarios: ['Atendimento ao cliente', 'Notificações de sistema', 'Triagem de caixa de entrada']
  },
  {
    id: 'calendar', name: 'Google Calendar', category: 'Workspace',
    icon: <Calendar size={20} className="text-blue-400" />,
    desc: 'Agendamento inteligente, resolução de conflitos e gestão de tempo.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Criar eventos', 'Ler agenda', 'Encontrar horários livres', 'Enviar convites'],
    limitations: ['Depende da atualização manual dos usuários'],
    idealScenarios: ['Agendamento de reuniões', 'Gestão de rotina de agentes', 'Lembretes']
  },
  {
    id: 'drive', name: 'Google Drive', category: 'Workspace',
    icon: <HardDrive size={20} className="text-emerald-400" />,
    desc: 'Armazenamento e recuperação de arquivos corporativos.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Upload/Download', 'Busca semântica de arquivos', 'Gestão de permissões'],
    limitations: ['Busca em arquivos muito grandes pode ser lenta'],
    idealScenarios: ['Repositório de conhecimento', 'Backup de logs', 'Compartilhamento de assets']
  },
  {
    id: 'docs', name: 'Google Docs', category: 'Workspace',
    icon: <FileText size={20} className="text-blue-500" />,
    desc: 'Geração e edição colaborativa de documentos de texto.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Criar relatórios', 'Edição simultânea', 'Extração de texto'],
    limitations: ['Formatação complexa via API é limitada'],
    idealScenarios: ['Geração de relatórios de missão', 'Documentação de código', 'Atas de reunião']
  },
  {
    id: 'sheets', name: 'Google Sheets', category: 'Workspace',
    icon: <Table size={20} className="text-emerald-500" />,
    desc: 'Manipulação de dados tabulares e automação de planilhas.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Leitura/Escrita de células', 'Criação de gráficos', 'Execução de macros (via Apps Script)'],
    limitations: ['Não substitui um banco de dados relacional para alta concorrência'],
    idealScenarios: ['Dashboards financeiros', 'Controle de inventário', 'Logs tabulares']
  },
  {
    id: 'slides', name: 'Google Slides', category: 'Workspace',
    icon: <Presentation size={20} className="text-amber-400" />,
    desc: 'Criação autônoma de apresentações visuais.',
    status: 'Online', complexity: 'High',
    capabilities: ['Gerar slides a partir de texto', 'Inserir imagens', 'Formatar layouts'],
    limitations: ['Design visual altamente dependente de templates pré-definidos'],
    idealScenarios: ['Apresentações de resultados', 'Pitch decks automatizados']
  },
  {
    id: 'meet', name: 'Google Meet', category: 'Workspace',
    icon: <Video size={20} className="text-green-500" />,
    desc: 'Gestão de videoconferências e extração de transcrições.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Criar links de reunião', 'Admitir participantes', 'Obter transcrição (se ativado)'],
    limitations: ['Agentes não podem "participar" visualmente (ainda)'],
    idealScenarios: ['Salas de crise', 'Reuniões agendadas automaticamente']
  },
  {
    id: 'chat', name: 'Google Chat', category: 'Workspace',
    icon: <MessageSquare size={20} className="text-emerald-400" />,
    desc: 'Comunicação síncrona com equipes humanas via webhooks/bots.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Enviar mensagens', 'Responder a comandos', 'Criar espaços'],
    limitations: ['Formatação restrita a cards específicos'],
    idealScenarios: ['Alertas de sistema', 'Aprovação HITL (Human-in-the-Loop)']
  },
  {
    id: 'keep', name: 'Google Keep', category: 'Workspace',
    icon: <StickyNote size={20} className="text-amber-300" />,
    desc: 'Gestão de notas rápidas e listas de tarefas.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Criar notas', 'Extrair texto de imagens (OCR básico)', 'Listas de checklist'],
    limitations: ['API não oficial/limitada em alguns contextos corporativos'],
    idealScenarios: ['Rascunhos rápidos', 'Memória de curto prazo do agente']
  },
  {
    id: 'forms', name: 'Google Forms', category: 'Workspace',
    icon: <FormInput size={20} className="text-purple-500" />,
    desc: 'Criação de formulários e coleta de dados estruturados.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Gerar formulários dinâmicos', 'Ler respostas', 'Notificar submissões'],
    limitations: ['Lógica de ramificação complexa é difícil via API'],
    idealScenarios: ['Pesquisas de satisfação', 'Coleta de feedback de usuários']
  },
  {
    id: 'sites', name: 'Google Sites', category: 'Workspace',
    icon: <Globe size={20} className="text-blue-300" />,
    desc: 'Geração rápida de portais internos e wikis.',
    status: 'Standby', complexity: 'High',
    capabilities: ['Criar páginas', 'Incorporar documentos', 'Publicar conteúdo'],
    limitations: ['API extremamente limitada para design customizado'],
    idealScenarios: ['Wikis de projeto', 'Dashboards estáticos']
  },

  // Google APIs
  {
    id: 'maps_api', name: 'Maps API', category: 'Google Cloud API',
    icon: <Map size={20} className="text-green-400" />,
    desc: 'Roteamento, cálculo de distâncias e renderização de mapas.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Cálculo de rotas', 'Matriz de distância', 'Elevação'],
    limitations: ['Custo por chamada pode escalar rapidamente'],
    idealScenarios: ['Logística', 'Otimização de rotas de entrega']
  },
  {
    id: 'places_api', name: 'Places API', category: 'Google Cloud API',
    icon: <MapPin size={20} className="text-red-500" />,
    desc: 'Busca de locais, detalhes de estabelecimentos e geocodificação.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Busca por texto/proximidade', 'Detalhes de local (reviews, horários)', 'Geocoding'],
    limitations: ['Dados de reviews limitados a 5 por chamada'],
    idealScenarios: ['Recomendações locais', 'Validação de endereços']
  },
  {
    id: 'youtube_api', name: 'YouTube Data API', category: 'Google Cloud API',
    icon: <Youtube size={20} className="text-red-600" />,
    desc: 'Busca de vídeos, extração de metadados e análise de canais.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Buscar vídeos', 'Ler comentários', 'Analisar métricas de canal'],
    limitations: ['Cotas diárias rigorosas'],
    idealScenarios: ['Monitoramento de marca', 'Pesquisa de tendências em vídeo']
  },
  {
    id: 'vision_api', name: 'Vision API', category: 'AI & ML',
    icon: <Eye size={20} className="text-blue-400" />,
    desc: 'Análise de imagens, detecção de objetos, rostos e OCR avançado.',
    status: 'Online', complexity: 'High',
    capabilities: ['OCR (Optical Character Recognition)', 'Detecção de labels', 'Detecção de conteúdo explícito'],
    limitations: ['Não entende contexto complexo de vídeo (usar Video Intelligence API)'],
    idealScenarios: ['Moderação de conteúdo', 'Digitalização de documentos físicos']
  },
  {
    id: 'translate_api', name: 'Translate API', category: 'AI & ML',
    icon: <Languages size={20} className="text-blue-500" />,
    desc: 'Tradução neural de textos em tempo real.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Tradução de texto', 'Detecção de idioma', 'Tradução de documentos (PDF, Word)'],
    limitations: ['Nuances culturais podem ser perdidas'],
    idealScenarios: ['Suporte multilíngue', 'Análise de inteligência global']
  },
  {
    id: 'speech_to_text', name: 'Speech-to-Text API', category: 'AI & ML',
    icon: <Mic size={20} className="text-amber-500" />,
    desc: 'Transcrição de áudio para texto com suporte a múltiplos idiomas.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Transcrição em tempo real', 'Diarização (identificação de locutores)', 'Adaptação de modelo'],
    limitations: ['Áudio ruidoso reduz drasticamente a precisão'],
    idealScenarios: ['Transcrição de reuniões', 'Comandos de voz para o sistema']
  },
  {
    id: 'text_to_speech', name: 'Text-to-Speech API', category: 'AI & ML',
    icon: <Volume2 size={20} className="text-amber-400" />,
    desc: 'Síntese de voz neural (WaveNet/Journey) a partir de texto.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Vozes neurais realistas', 'Controle SSML (pitch, velocidade)', 'Múltiplos idiomas'],
    limitations: ['Emoção na voz ainda é limitada comparada a humanos'],
    idealScenarios: ['Feedback auditivo do sistema', 'Acessibilidade']
  },
  {
    id: 'natural_language', name: 'Natural Language API', category: 'AI & ML',
    icon: <BrainCircuit size={20} className="text-purple-400" />,
    desc: 'Análise de sentimento, extração de entidades e classificação de texto.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Análise de sentimento', 'Extração de entidades', 'Análise sintática'],
    limitations: ['Modelos LLM modernos (Gemini) frequentemente superam em tarefas complexas'],
    idealScenarios: ['Triagem rápida de feedback', 'Classificação de tickets de suporte']
  },
  {
    id: 'cloud_storage', name: 'Cloud Storage API', category: 'Google Cloud API',
    icon: <Database size={20} className="text-blue-300" />,
    desc: 'Armazenamento de objetos (blobs) escalável e seguro.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Upload/Download de arquivos grandes', 'Geração de URLs assinadas', 'Gestão de ciclo de vida'],
    limitations: ['Não é um banco de dados consultável (usar BigQuery/Firestore)'],
    idealScenarios: ['Data lakes', 'Armazenamento de backups', 'Hospedagem de assets estáticos']
  },
  {
    id: 'cloud_functions', name: 'Cloud Functions', category: 'Execution',
    icon: <Server size={20} className="text-slate-400" />,
    desc: 'Execução de código serverless orientada a eventos.',
    status: 'Online', complexity: 'High',
    capabilities: ['Execução de scripts Node/Python', 'Gatilhos HTTP/PubSub', 'Escalonamento automático'],
    limitations: ['Cold starts podem causar latência inicial', 'Tempo máximo de execução (timeout)'],
    idealScenarios: ['Webhooks', 'Processamento assíncrono leve', 'Integrações customizadas']
  },
  {
    id: 'bigquery', name: 'BigQuery API', category: 'Google Cloud API',
    icon: <BarChart size={20} className="text-blue-600" />,
    desc: 'Data warehouse serverless para análise de petabytes de dados.',
    status: 'Online', complexity: 'High',
    capabilities: ['Consultas SQL em larga escala', 'Machine Learning integrado (BQML)', 'Streaming de dados'],
    limitations: ['Consultas mal otimizadas podem ser muito caras'],
    idealScenarios: ['Análise de telemetria do sistema', 'Business Intelligence', 'Processamento de logs massivos']
  },
  {
    id: 'firebase', name: 'Firebase APIs', category: 'Google Cloud API',
    icon: <Flame size={20} className="text-amber-500" />,
    desc: 'Backend-as-a-Service: Auth, Firestore, Realtime DB, Cloud Messaging.',
    status: 'Online', complexity: 'Medium',
    capabilities: ['Sincronização de dados em tempo real', 'Autenticação de usuários', 'Notificações Push'],
    limitations: ['Consultas complexas no Firestore requerem modelagem de dados específica'],
    idealScenarios: ['Estado do sistema em tempo real', 'Gestão de usuários', 'Chat ao vivo']
  },
  {
    id: 'vertex_ai', name: 'Vertex AI API', category: 'AI & ML',
    icon: <Sparkles size={20} className="text-purple-500" />,
    desc: 'Plataforma MLOps unificada e acesso a modelos fundacionais (Gemini, Imagen).',
    status: 'Online', complexity: 'High',
    capabilities: ['Treinamento de modelos customizados', 'Deploy de endpoints', 'Acesso a LLMs via API'],
    limitations: ['Curva de aprendizado acentuada para MLOps customizado'],
    idealScenarios: ['Fine-tuning de modelos para o N14Claw', 'Pipelines de ML complexos']
  },
  
  // Legacy/Custom Tools
  {
    id: 'web_search', name: 'Web Search (Tavily)', category: 'Other',
    icon: <Search size={20} className="text-slate-400" />,
    desc: 'Busca semântica e extração avançada de conteúdo via Tavily API.',
    status: 'Online', complexity: 'Low',
    capabilities: ['Busca em tempo real', 'Extração de conteúdo limpo'],
    limitations: ['Depende da disponibilidade da API de terceiros'],
    idealScenarios: ['Pesquisa de notícias recentes', 'Fact-checking']
  },
  {
    id: 'browser_subagent', name: 'Browser Subagent', category: 'Execution',
    icon: <TerminalSquare size={20} className="text-slate-400" />,
    desc: 'Agente local acoplado ao Playwright para raspagem headless.',
    status: 'Online', complexity: 'High',
    capabilities: ['Navegação autônoma', 'Interação com DOM', 'Bypass de captchas simples'],
    limitations: ['Alto consumo de recursos locais', 'Frágil a mudanças de layout web'],
    idealScenarios: ['Scraping de sites sem API', 'Automação de tarefas web repetitivas']
  }
];
