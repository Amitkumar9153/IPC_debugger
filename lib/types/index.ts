export type NodeType = 'process' | 'queue' | 'memory';

export interface ProcessNode {
  id: string;
  type: 'process';
  name: string;
  pid: number;
  x: number;
  y: number;
  color?: string;
  description?: string;
}

export interface QueueNode {
  id: string;
  type: 'queue';
  name: string;
  capacity: number;
  x: number;
  y: number;
  currentSize: number;
  color?: string;
}

export interface SharedMemoryNode {
  id: string;
  type: 'memory';
  name: string;
  size: number;
  x: number;
  y: number;
  color?: string;
}

export type Node = ProcessNode | QueueNode | SharedMemoryNode;

export interface Connection {
  id: string;
  source: string;
  target: string;
  sourcePort?: string;
  targetPort?: string;
  messageType?: string;
}

export interface Message {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  payload: Record<string, any>;
  timestamp: number;
  priority?: number;
}

export interface ScheduledMessage extends Message {
  scheduledTime: number;
  isProcessed?: boolean;
  processedAt?: number;
}

export interface GraphState {
  nodes: Node[];
  connections: Connection[];
  messages: Message[];
  scheduledMessages?: ScheduledMessage[];
}

export interface SimulationEvent {
  type: 'deadlock' | 'race-condition' | 'queue-overflow' | 'starvation' | 'blocking';
  nodeId: string;
  message: string;
  timestamp: number;
  severity: 'warning' | 'error' | 'critical';
  waitTime?: number;
  resourceBlocked?: string[];
  relatedNodes?: string[];
}

export interface SimulationState {
  isRunning: boolean;
  isPaused: boolean;
  currentTime: number;
  events: SimulationEvent[];
  animatingMessages: string[];
  processWaitTimes: Record<string, number>;
  blockedResources: Record<string, string[]>;
}

export interface DeadlockInfo {
  cycleNodes: string[];
  resourceContention: boolean;
  waitChain: string[];
}
