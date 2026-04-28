'use client';

import { create } from 'zustand';
import {
  Node,
  Connection,
  Message,
  ScheduledMessage,
  SimulationState,
  SimulationEvent,
} from '@/lib/types';

interface GraphStore {
  nodes: Node[];
  connections: Connection[];
  messages: Message[];
  scheduledMessages: ScheduledMessage[];
  simulation: SimulationState;

  // Node operations
  addNode: (node: Node) => void;
  removeNode: (id: string) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  moveNode: (id: string, x: number, y: number) => void;

  // Connection operations
  addConnection: (connection: Connection) => void;
  removeConnection: (id: string) => void;

  // Message operations
  addMessage: (message: Message) => void;
  clearMessages: () => void;

  // Scheduled message operations
  addScheduledMessage: (message: ScheduledMessage) => void;
  removeScheduledMessage: (id: string) => void;
  processScheduledMessages: (currentTime: number) => ScheduledMessage[];
  getScheduledMessages: () => ScheduledMessage[];

  // Simulation operations
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  stopSimulation: () => void;
  addSimulationEvent: (event: SimulationEvent) => void;
  clearSimulationEvents: () => void;

  // Utilities
  clear: () => void;
  getNodeById: (id: string) => Node | undefined;
  getConnectionsByNode: (nodeId: string) => Connection[];
}

const initialSimulationState: SimulationState = {
  isRunning: false,
  isPaused: false,
  currentTime: 0,
  events: [],
  animatingMessages: [],
  processWaitTimes: {},
  blockedResources: {},
};

export const useGraphStore = create<GraphStore>((set, get) => ({
  nodes: [],
  connections: [],
  messages: [],
  scheduledMessages: [],
  simulation: initialSimulationState,

  addNode: (node: Node) =>
    set((state) => ({
      nodes: [...state.nodes, node],
    })),

  removeNode: (id: string) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== id),
      connections: state.connections.filter(
        (c) => c.source !== id && c.target !== id
      ),
    })),

  updateNode: (id: string, updates: Partial<Node>) =>
    set((state) => {
      return {
        nodes: state.nodes.map((n) => {
          if (n.id === id) {
            return { ...n, ...updates } as Node;
          }
          return n;
        }),
      };
    }),

  moveNode: (id: string, x: number, y: number) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, x, y } : n
      ),
    })),

  addConnection: (connection: Connection) =>
    set((state) => ({
      connections: [...state.connections, connection],
    })),

  removeConnection: (id: string) =>
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== id),
    })),

  addMessage: (message: Message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  clearMessages: () =>
    set((state) => ({
      messages: [],
    })),

  addScheduledMessage: (message: ScheduledMessage) =>
    set((state) => ({
      scheduledMessages: [...state.scheduledMessages, message],
    })),

  removeScheduledMessage: (id: string) =>
    set((state) => ({
      scheduledMessages: state.scheduledMessages.filter((m) => m.id !== id),
    })),

  processScheduledMessages: (currentTime: number) => {
    const state = get();
    const toProcess = state.scheduledMessages.filter(
      (m) => m.scheduledTime <= currentTime && !m.isProcessed
    );

    if (toProcess.length > 0) {
      set((state) => ({
        scheduledMessages: state.scheduledMessages.map((m) =>
          toProcess.find((p) => p.id === m.id)
            ? { ...m, isProcessed: true, processedAt: currentTime }
            : m
        ),
        messages: [
          ...state.messages,
          ...toProcess.map((m) => ({
            id: m.id,
            sourceNodeId: m.sourceNodeId,
            targetNodeId: m.targetNodeId,
            payload: m.payload,
            timestamp: currentTime,
            priority: m.priority,
          })),
        ],
      }));
    }

    return toProcess;
  },

  getScheduledMessages: () => {
    const state = get();
    return state.scheduledMessages;
  },

  startSimulation: () =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        isRunning: true,
        isPaused: false,
        currentTime: 0,
        events: [],
      },
    })),

  pauseSimulation: () =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        isPaused: true,
      },
    })),

  resumeSimulation: () =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        isPaused: false,
      },
    })),

  stopSimulation: () =>
    set((state) => ({
      simulation: initialSimulationState,
      animatedPackets: [],
    })),

  addSimulationEvent: (event: SimulationEvent) =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        events: [...state.simulation.events, event],
      },
    })),

  clearSimulationEvents: () =>
    set((state) => ({
      simulation: {
        ...state.simulation,
        events: [],
      },
    })),

  clear: () =>
    set({
      nodes: [],
      connections: [],
      messages: [],
      scheduledMessages: [],
      simulation: initialSimulationState,
    }),

  getNodeById: (id: string) => {
    const state = get();
    return state.nodes.find((n) => n.id === id);
  },

  getConnectionsByNode: (nodeId: string) => {
    const state = get();
    return state.connections.filter(
      (c) => c.source === nodeId || c.target === nodeId
    );
  },
}));
