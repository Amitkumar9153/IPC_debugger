'use client';

import React, { useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Node } from '@/lib/types';
import { apiClient } from '@/lib/api/client';
import { v4 as uuidv4 } from 'uuid';
import { Trash2, Play, Pause, Square, Plus, Send, Clock } from 'lucide-react';

interface ControlSidebarProps {
  socket?: WebSocket | null;
  isConnected: boolean;
  latestMessage: string;
  onAddNode?: (node: Node) => void;
  onOpenExport?: () => void;
  onOpenReplay?: () => void;
}

const ControlSidebar: React.FC<ControlSidebarProps> = ({ 
  socket,
  isConnected,
  latestMessage,
  onAddNode,
  onOpenExport,
  onOpenReplay,
}) => {
  const store = useGraphStore();
  const [expanded, setExpanded] = useState(false);
  const [sourceNodeId, setSourceNodeId] = useState('');
  const [targetNodeId, setTargetNodeId] = useState('');
  const [messageText, setMessageText] = useState('');
  const [tab, setTab] = useState<'send' | 'schedule'>('send');
  const [scheduleTime, setScheduleTime] = useState(1000);

  const addProcessNode = () => {
    const node: Node = {
      id: uuidv4(),
      type: 'process',
      name: `Process-${Math.random().toString(36).substr(2, 5)}`,
      pid: Math.floor(Math.random() * 9999) + 1000,
      x: Math.random() * 400,
      y: Math.random() * 400,
      color: 'from-blue-600 to-blue-800',
    };
    store.addNode(node);
    onAddNode?.(node);
  };

  const addQueueNode = () => {
    const node: Node = {
      id: uuidv4(),
      type: 'queue',
      name: `Queue-${Math.random().toString(36).substr(2, 5)}`,
      capacity: 100,
      currentSize: 0,
      x: Math.random() * 400,
      y: Math.random() * 400,
      color: 'from-purple-600 to-purple-800',
    };
    store.addNode(node);
    onAddNode?.(node);
  };

  const addMemoryNode = () => {
    const node: Node = {
      id: uuidv4(),
      type: 'memory',
      name: `Memory-${Math.random().toString(36).substr(2, 5)}`,
      size: 4096,
      x: Math.random() * 400,
      y: Math.random() * 400,
      color: 'from-cyan-600 to-cyan-800',
    };
    store.addNode(node);
    onAddNode?.(node);
  };

  const toggleSimulation = async () => {
    try {
      if (store.simulation.isRunning) {
        if (store.simulation.isPaused) {
          await apiClient.resumeSimulation();
          store.resumeSimulation();
        } else {
          await apiClient.pauseSimulation();
          store.pauseSimulation();
        }
      } else {
        await apiClient.startSimulation();
        store.startSimulation();
      }
    } catch (error) {
      console.error('Simulation control error:', error);
      if (store.simulation.isRunning) {
        store.pauseSimulation();
      } else {
        store.startSimulation();
      }
    }
  };

  const stopSimulation = async () => {
    try {
      await apiClient.stopSimulation();
    } catch (error) {
      console.error('Failed to stop backend simulation:', error);
    }
    store.stopSimulation();
  };

  const clearAll = async () => {
    if (confirm('Are you sure you want to clear all nodes and connections?')) {
      try {
        if (store.simulation.isRunning) {
          await apiClient.stopSimulation();
        }
      } catch (error) {
        console.error('Failed to stop simulation before clear:', error);
      }
      store.clear();
    }
  };

  const sendMessage = () => {
    if (!messageText.trim() || !sourceNodeId || !targetNodeId) {
      alert('Please choose source, target and message text.');
      return;
    }

    const newMessage = {
      id: uuidv4(),
      sourceNodeId,
      targetNodeId,
      payload: { text: messageText, sentAt: Date.now() },
      timestamp: store.simulation.currentTime,
      priority: 1,
    };

    store.addMessage(newMessage);

    if (socket && socket.readyState === WebSocket.OPEN) {
      apiClient.sendWebSocketMessage(socket, {
        type: 'send_message',
        data: newMessage,
      });
    }

    setMessageText('');
    setSourceNodeId('');
    setTargetNodeId('');
  };

  const scheduleMessage = () => {
    if (!messageText.trim() || !sourceNodeId || !targetNodeId || scheduleTime <= 0) {
      alert('Please fill all fields and set a valid schedule time.');
      return;
    }

    const scheduled = {
      id: uuidv4(),
      sourceNodeId,
      targetNodeId,
      payload: { text: messageText, scheduledAt: Date.now() },
      timestamp: store.simulation.currentTime,
      priority: 1,
      scheduledTime: scheduleTime,
    };

    store.addScheduledMessage(scheduled);

    if (socket && socket.readyState === WebSocket.OPEN) {
      apiClient.sendWebSocketMessage(socket, {
        type: 'schedule_message',
        data: scheduled,
      });
    }

    setMessageText('');
    setSourceNodeId('');
    setTargetNodeId('');
    setScheduleTime(1000);
  };

  const loadDemoGraph = () => {
    store.clear();

    const p1: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Demo-Process-1',
      pid: 7101,
      x: 120,
      y: 80,
      color: 'from-blue-600 to-blue-800',
    };
    const p2: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Demo-Process-2',
      pid: 7212,
      x: 320,
      y: 240,
      color: 'from-blue-600 to-blue-800',
    };
    const q1: Node = {
      id: uuidv4(),
      type: 'queue',
      name: 'Demo-Queue-1',
      capacity: 100,
      currentSize: 0,
      x: 520,
      y: 100,
      color: 'from-purple-600 to-purple-800',
    };
    const m1: Node = {
      id: uuidv4(),
      type: 'memory',
      name: 'Demo-Memory-1',
      size: 4096,
      x: 520,
      y: 260,
      color: 'from-cyan-600 to-cyan-800',
    };

    store.addNode(p1);
    store.addNode(p2);
    store.addNode(q1);
    store.addNode(m1);

    store.addConnection({ id: uuidv4(), source: p1.id, target: q1.id });
    store.addConnection({ id: uuidv4(), source: q1.id, target: p2.id });
    store.addConnection({ id: uuidv4(), source: p2.id, target: p1.id });
    store.addConnection({ id: uuidv4(), source: p2.id, target: m1.id });
  };

  const processNodes = store.nodes.filter((n) => n.type === 'process');
  const queueNodes = store.nodes.filter((n) => n.type === 'queue');
  const allNodes = [...processNodes, ...queueNodes];
  const statusText = isConnected ? 'Connected to backend' : 'Backend disconnected';
  const statusBadge = isConnected ? 'bg-emerald-600' : 'bg-red-600';
  const disabledSend = !messageText.trim() || !sourceNodeId || !targetNodeId || (tab === 'schedule' && scheduleTime <= 0);

  return (
    <div className="h-full bg-slate-800 border-r border-slate-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 bg-gradient-to-r from-slate-800 to-slate-900">
        <h2 className="text-sm font-bold text-white mb-2">IPC Debugger</h2>
        <p className="text-xs text-slate-400">Design your IPC system</p>
      </div>

      {/* Controls */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Add Nodes Section */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Add Nodes
          </h3>
          <button
            onClick={addProcessNode}
            className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Process
          </button>
          <button
            onClick={addQueueNode}
            className="w-full px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Queue
          </button>
          <button
            onClick={addMemoryNode}
            className="w-full px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Memory
          </button>
          <button
            onClick={loadDemoGraph}
            className="w-full px-3 py-2 bg-slate-600 hover:bg-slate-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Play size={16} />
            Load Demo Graph
          </button>
        </div>

        {/* Message Controls */}
        <div className="space-y-2 pt-4 border-t border-slate-700">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Messages
            </h3>
            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold text-white ${statusBadge}`}>
              {isConnected ? '● Online' : '○ Offline'}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            {latestMessage || 'Waiting for backend connection...'}
          </p>

          <div className="space-y-2">
            <select
              value={sourceNodeId}
              onChange={(e) => setSourceNodeId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
            >
              <option value="">Select source node</option>
              {allNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </select>
            <select
              value={targetNodeId}
              onChange={(e) => setTargetNodeId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
            >
              <option value="">Select target node</option>
              {allNodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Enter message text"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white resize-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('send')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${tab === 'send' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
            >
              Send
            </button>
            <button
              type="button"
              onClick={() => setTab('schedule')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium ${tab === 'schedule' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
            >
              Schedule
            </button>
          </div>

          {tab === 'schedule' && (
            <input
              type="number"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(Number(e.target.value))}
              min={100}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
              placeholder="Delay in ms"
            />
          )}

          <button
            onClick={tab === 'send' ? sendMessage : scheduleMessage}
            disabled={disabledSend}
            className={`w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${disabledSend ? 'bg-slate-600 text-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
          >
            {tab === 'send' ? <Send size={16} /> : <Clock size={16} />}
            {tab === 'send' ? 'Send Message' : 'Schedule Message'}
          </button>
        </div>

        {/* Simulation Section */}
        <div className="space-y-2 pt-4 border-t border-slate-700">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Simulation
          </h3>
          <div className="flex gap-2">
            <button
              onClick={toggleSimulation}
              className={`flex-1 px-3 py-2 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 ${
                store.simulation.isRunning
                  ? store.simulation.isPaused
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-yellow-600 hover:bg-yellow-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {store.simulation.isRunning ? (
                <>
                  {store.simulation.isPaused ? (
                    <>
                      <Play size={16} />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause size={16} />
                      Pause
                    </>
                  )}
                </>
              ) : (
                <>
                  <Play size={16} />
                  Start
                </>
              )}
            </button>
            {store.simulation.isRunning && (
              <button
                onClick={stopSimulation}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                title="Stop simulation"
              >
                <Square size={16} />
              </button>
            )}
          </div>
          {store.simulation.isRunning && (
            <div className="text-xs text-slate-400 flex items-center justify-between">
              <span>Status:</span>
              <span className="text-white font-semibold">
                {store.simulation.isPaused ? 'Paused' : 'Running'}
              </span>
            </div>
          )}
        </div>

        {/* Graph Info */}
        <div className="space-y-2 pt-4 border-t border-slate-700">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Graph Info
          </h3>
          <div className="space-y-1 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Nodes:</span>
              <span className="text-white font-semibold">{store.nodes.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Connections:</span>
              <span className="text-white font-semibold">{store.connections.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Messages:</span>
              <span className="text-white font-semibold">{store.messages.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Events:</span>
              <span className="text-white font-semibold">
                {store.simulation.events.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700 space-y-2">
        <button
          onClick={() => onOpenExport?.()}
          className="w-full px-3 py-2 bg-blue-900 hover:bg-blue-800 text-blue-100 text-sm font-medium rounded-lg transition-colors"
        >
          Export/Import
        </button>
        <button
          onClick={() => onOpenReplay?.()}
          className="w-full px-3 py-2 bg-purple-900 hover:bg-purple-800 text-purple-100 text-sm font-medium rounded-lg transition-colors"
        >
          Replay
        </button>
        <button
          onClick={clearAll}
          className="w-full px-3 py-2 bg-red-900 hover:bg-red-800 text-red-100 text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Trash2 size={16} />
          Clear All
        </button>
      </div>
    </div>
  );
};

export default ControlSidebar;
