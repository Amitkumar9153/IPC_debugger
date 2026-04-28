import axios, { AxiosInstance } from 'axios';
import { GraphState, SimulationEvent } from '@/lib/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

class IPCDebuggerAPI {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await this.client.get('/health');
    return response.data;
  }

  // Graph operations
  async getGraph(): Promise<GraphState> {
    const response = await this.client.get('/api/graph');
    return response.data;
  }

  async updateGraph(graph: GraphState): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/api/graph', graph);
    return response.data;
  }

  // Validation
  async validateGraph(graph: GraphState): Promise<{
    valid: boolean;
    issues: SimulationEvent[];
    nodeCount: number;
    connectionCount: number;
  }> {
    const response = await this.client.post('/api/graph/validate', graph);
    return response.data;
  }

  // Simulation control
  async startSimulation(): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/api/simulation/start');
    return response.data;
  }

  async pauseSimulation(): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/api/simulation/pause');
    return response.data;
  }

  async resumeSimulation(): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/api/simulation/resume');
    return response.data;
  }

  async stopSimulation(): Promise<{ status: string; message: string }> {
    const response = await this.client.post('/api/simulation/stop');
    return response.data;
  }

  async getSimulationState(): Promise<any> {
    const response = await this.client.get('/api/simulation/state');
    return response.data;
  }

  // WebSocket connection
  connectWebSocket(
    onMessage: (data: any) => void,
    onError: (error: Event) => void,
    onClose: (event: CloseEvent) => void
  ): WebSocket {
    const ws = new WebSocket(`${WS_URL}/ws/simulation`);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    ws.onerror = onError;
    ws.onclose = onClose;

    return ws;
  }

  sendWebSocketMessage(ws: WebSocket, data: any): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
    }
  }
}

export const apiClient = new IPCDebuggerAPI();
