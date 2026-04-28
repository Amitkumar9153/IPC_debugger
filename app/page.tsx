'use client';

import React, { useEffect, useState } from 'react';
import Canvas from '@/components/Canvas';
import ControlSidebar from '@/components/ControlSidebar';
import LogsPanel from '@/components/LogsPanel';
import StatsPanel from '@/components/StatsPanel';
import ChartsPanel from '@/components/ChartsPanel';
import ExportImportPanel from '@/components/ExportImportPanel';
import ReplayPanel from '@/components/ReplayPanel';
import DemoScenarios from '@/components/DemoScenarios';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { apiClient } from '@/lib/api/client';
import { useSimulationSocket } from '@/lib/hooks/useSimulationSocket';
import { Node as IPCNode } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const [logsOpen, setLogsOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(true);
  const [chartsOpen, setChartsOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const store = useGraphStore();
  const { socket, isConnected, latestMessage, connectionAttempts } = useSimulationSocket();

  const createDemoGraph = () => {
    if (store.nodes.length || store.connections.length) return;

    store.clear();

    const processA: IPCNode = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-A',
      pid: 4321,
      x: 120,
      y: 80,
      color: 'from-blue-600 to-blue-800',
    };

    const processB: IPCNode = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-B',
      pid: 5490,
      x: 320,
      y: 220,
      color: 'from-blue-600 to-blue-800',
    };

    const queueA: IPCNode = {
      id: uuidv4(),
      type: 'queue',
      name: 'Queue-X',
      capacity: 100,
      currentSize: 0,
      x: 520,
      y: 90,
      color: 'from-purple-600 to-purple-800',
    };

    const memoryA: IPCNode = {
      id: uuidv4(),
      type: 'memory',
      name: 'SharedMemory-Y',
      size: 4096,
      x: 520,
      y: 280,
      color: 'from-cyan-600 to-cyan-800',
    };

    store.addNode(processA);
    store.addNode(processB);
    store.addNode(queueA);
    store.addNode(memoryA);

    store.addConnection({
      id: uuidv4(),
      source: processA.id,
      target: queueA.id,
    });
    store.addConnection({
      id: uuidv4(),
      source: queueA.id,
      target: processB.id,
    });
    store.addConnection({
      id: uuidv4(),
      source: processB.id,
      target: processA.id,
    });
    store.addConnection({
      id: uuidv4(),
      source: processB.id,
      target: memoryA.id,
    });
  };

  useEffect(() => {
    if (!store.nodes.length && !store.connections.length) {
      createDemoGraph();
    }
  }, [store.nodes.length, store.connections.length]);

  useEffect(() => {
    if (!store.nodes.length && !store.connections.length) return;

    const graph = {
      nodes: store.nodes,
      connections: store.connections,
      messages: store.messages,
      scheduledMessages: store.scheduledMessages,
    };

    apiClient.updateGraph(graph).catch((error) => {
      console.error('Failed to sync graph to backend:', error);
    });
  }, [store.nodes, store.connections, store.messages, store.scheduledMessages]);

  return (
    <div className="flex h-screen w-screen bg-slate-900 overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 flex-shrink-0">
        <ControlSidebar 
          socket={socket}
          isConnected={isConnected}
          latestMessage={latestMessage}
          onOpenExport={() => setExportOpen(true)}
          onOpenReplay={() => setReplayOpen(true)}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Backend Connection Banner */}
        {!isConnected && (
          <div className="bg-yellow-900/50 border-b border-yellow-700 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
              <div>
                <p className="text-sm font-semibold text-yellow-200">
                  {connectionAttempts >= 10 
                    ? 'Backend Server Not Running' 
                    : 'Connecting to Backend...'}
                </p>
                <p className="text-xs text-yellow-300/80">
                  {connectionAttempts >= 10
                    ? 'Start the backend server with: python backend/main.py'
                    : latestMessage}
                </p>
              </div>
            </div>
            <div className="text-xs text-yellow-300/60">
              {connectionAttempts > 0 && connectionAttempts < 10 && `Attempt ${connectionAttempts}/10`}
            </div>
          </div>
        )}
        
        {/* Header */}
        <div className="h-14 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 flex items-center px-6 justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">IPC Debugger</h1>
            <p className="text-xs text-slate-400">
              {store.simulation.isRunning
                ? `Running • t=${store.simulation.currentTime}ms`
                : 'Ready'}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setDemoOpen(true)}
              className="px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
            >
              📚 Demo Scenarios
            </button>
            <button
              onClick={() => setLogsOpen(!logsOpen)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                logsOpen
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Logs ({store.simulation.events.length})
            </button>
            <button
              onClick={() => setChartsOpen(!chartsOpen)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                chartsOpen
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Charts
            </button>
            <button
              onClick={() => setStatsOpen(!statsOpen)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                statsOpen
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              Stats
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Canvas */}
          <div className="flex-1 relative">
            <Canvas />
          </div>

          {/* Right Sidebar */}
          {(statsOpen || chartsOpen) && (
            <div className="w-80 bg-slate-800 border-l border-slate-700 overflow-y-auto p-4 space-y-6">
              {statsOpen && (
                <div>
                  <h2 className="text-sm font-bold text-white mb-3">Overview</h2>
                  <StatsPanel />
                </div>
              )}

              {chartsOpen && (
                <div>
                  <h2 className="text-sm font-bold text-white mb-3">Analytics</h2>
                  <ChartsPanel />
                </div>
              )}

              {statsOpen && (
                <div className="pt-4 border-t border-slate-700">
                  <h3 className="text-sm font-bold text-white mb-3">
                    Recent Events
                  </h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {store.simulation.events.slice(-5).map((event, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded text-xs border-l-4 ${
                          event.severity === 'critical'
                            ? 'bg-red-900/30 border-red-700 text-red-200'
                            : event.severity === 'error'
                            ? 'bg-orange-900/30 border-orange-700 text-orange-200'
                            : 'bg-yellow-900/30 border-yellow-700 text-yellow-200'
                        }`}
                      >
                        <div className="font-semibold">{event.type}</div>
                        <div className="text-xs opacity-75 truncate">
                          {event.message}
                        </div>
                      </div>
                    ))}
                    {store.simulation.events.length === 0 && (
                      <div className="text-slate-500 text-center py-4">
                        No events
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Logs Panel */}
      <LogsPanel
        isOpen={logsOpen}
        onClose={() => setLogsOpen(false)}
        socket={socket}
        isConnected={isConnected}
        latestMessage={latestMessage}
      />

      {/* Export/Import Panel */}
      <ExportImportPanel 
        isOpen={exportOpen} 
        onClose={() => setExportOpen(false)} 
      />

      {/* Replay Panel */}
      <ReplayPanel 
        isOpen={replayOpen} 
        onClose={() => setReplayOpen(false)} 
      />

      {/* Demo Scenarios */}
      <DemoScenarios 
        isOpen={demoOpen} 
        onClose={() => setDemoOpen(false)} 
      />
    </div>
  );
}
