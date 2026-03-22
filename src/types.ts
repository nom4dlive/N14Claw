export type SoulId = string;

export interface PersonaIdentity {
  name: string;
  role: 'strategist' | 'explorer' | 'communicator' | 'guardian' | 'engineer';
  communicationStyle: string;
  personalGoals: string[];
  contextualMemory: string[];
  socialStance: 'cooperative' | 'competitive' | 'neutral';
}

export interface Soul {
  id: SoulId;
  name: string;
  role: string;
  status: 'idle' | 'active' | 'processing' | 'offline';
  lastActive: string;
  description: string;
  identity?: PersonaIdentity;
}

export interface Task {
  id: string;
  soulId: SoulId;
  content: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  type?: string;
  timestamp: any; // Use any to allow serverTimestamp() or string
  metadata?: Record<string, any>;
}

export interface TelemetryEvent {
  id: string;
  type: string;
  source: string;
  payload: any;
  timestamp: string;
}

export interface CognitiveNode {
  id: string;
  label: string;
  type: 'soul' | 'task' | 'data';
  val: number;
}

export interface CognitiveLink {
  source: string;
  target: string;
}
