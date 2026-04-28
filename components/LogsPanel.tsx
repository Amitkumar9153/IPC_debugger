'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { apiClient } from '@/lib/api/client';
import { AlertCircle, AlertTriangle, X, Zap, Send, Clock } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface LogsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  socket?: WebSocket | null;
  isConnected: boolean;
  latestMessage: string;
}

const LogsPanel: React.FC<LogsPanelProps> = ({ isOpen, onClose, socket, isConnected, latestMessage }) => {
  const store = useGraphStore();
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const [messageText, setMessageText] = useState('');
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [tab, setTab] = useState<'send' | 'schedule'>('send');
  const [scheduleTime, setScheduleTime] = useState<number>(1000);
  const [scheduledList, setScheduledList] = useState(false);


  // Auto-scroll to bottom
  useEffect(() => {
    if (logsContainerRef.current) {
      logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
    }
  }, [store.simulation.events]);

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedSource || !selectedTarget) {
      alert('Please fill all fields');
      return;
    }

    const newMessage = {
      id: uuidv4(),
      sourceNodeId: selectedSource,
      targetNodeId: selectedTarget,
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
    setSelectedSource('');
    setSelectedTarget('');
  };

  const handleScheduleMessage = () => {
    if (!messageText.trim() || !selectedSource || !selectedTarget || scheduleTime <= 0) {
      alert('Please fill all fields and set a valid time');
      return;
    }

    const newScheduledMessage = {
      id: uuidv4(),
      sourceNodeId: selectedSource,
      targetNodeId: selectedTarget,
      payload: { text: messageText, scheduledAt: Date.now() },
      timestamp: store.simulation.currentTime,
      priority: 1,
      scheduledTime: scheduleTime,
    };

    store.addScheduledMessage(newScheduledMessage);

    if (socket && socket.readyState === WebSocket.OPEN) {
      apiClient.sendWebSocketMessage(socket, {
        type: 'schedule_message',
        data: newScheduledMessage,
      });
    }

    setMessageText('');
    setSelectedSource('');
    setSelectedTarget('');
    setScheduleTime(1000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-900/30 border-red-700 text-red-200';
      case 'error':
        return 'bg-orange-900/30 border-orange-700 text-orange-200';
      case 'warning':
        return 'bg-yellow-900/30 border-yellow-700 text-yellow-200';
      default:
        return 'bg-blue-900/30 border-blue-700 text-blue-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
      case 'error':
        return <AlertCircle size={16} className="text-red-400" />;
      case 'warning':
        return <AlertTriangle size={16} className="text-yellow-400" />;
      default:
        return <Zap size={16} className="text-blue-400" />;
    }
  };

  const processNodes = store.nodes.filter(n => n.type === 'process');
  const queueNodes = store.nodes.filter(n => n.type === 'queue');
  const allNodes = [...processNodes, ...queueNodes];
  const scheduledMessages = store.getScheduledMessages();

  return (
    <div
      className={`fixed bottom-0 right-0 top-0 w-96 bg-slate-900 border-l border-slate-700 transform transition-transform duration-300 flex flex-col z-40 ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="h-14 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 flex items-center justify-between px-4 flex-shrink-0">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`}
          ></div>
          Logs & Messages
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Tab Buttons */}
      {!scheduledList && (
        <div className="flex gap-2 px-3 py-2 border-b border-slate-700 bg-slate-800/50 flex-shrink-0">
          <button
            onClick={() => setTab('send')}
            className={`flex-1 py-1.5 px-2 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-1 ${
              tab === 'send'
                ? 'bg-cyan-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Send size={14} />
            Send Now
          </button>
          <button
            onClick={() => setTab('schedule')}
            className={`flex-1 py-1.5 px-2 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-1 ${
              tab === 'schedule'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <Clock size={14} />
            Schedule
          </button>
          {scheduledMessages.length > 0 && (
            <button
              onClick={() => setScheduledList(true)}
              className="px-2 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded text-xs font-semibold transition-colors"
            >
              📋 {scheduledMessages.length}
            </button>
          )}
        </div>
      )}

      {/* Scheduled Messages List */}
      {scheduledList && (
        <div className="flex-1 overflow-y-auto border-b border-slate-700 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-700 bg-slate-800/50">
            <h4 className="text-sm font-bold text-slate-300">Scheduled Messages</h4>
            <button
              onClick={() => setScheduledList(false)}
              className="text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
          </div>
          <div className="p-3 space-y-2 overflow-y-auto">
            {scheduledMessages.length === 0 ? (
              <div className="text-slate-500 text-center py-8">
                No scheduled messages
              </div>
            ) : (
              scheduledMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3 rounded border ${
                    msg.isProcessed
                      ? 'bg-green-900/20 border-green-700'
                      : 'bg-purple-900/20 border-purple-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-semibold text-slate-200">
                      {store.nodes.find(n => n.id === msg.sourceNodeId)?.name || msg.sourceNodeId} →{' '}
                      {store.nodes.find(n => n.id === msg.targetNodeId)?.name || msg.targetNodeId}
                    </span>
                    {msg.isProcessed && (
                      <span className="text-xs bg-green-600/50 text-green-200 px-1.5 rounded">
                        ✓ Sent
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-300 mb-1 truncate">
                    {(msg.payload as any)?.text || 'No message'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Schedule: {msg.scheduledTime}ms {msg.isProcessed && `(sent at ${msg.processedAt}ms)`}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Send Message Section */}
      {!scheduledList && (
        <div className="flex-shrink-0 border-b border-slate-700 p-3 space-y-2 bg-slate-800/50">
          <h4 className="text-xs font-bold text-slate-300">
            {tab === 'send' ? '📨 Send Message' : '⏱️ Schedule Message'}
          </h4>
          <div className="space-y-1">
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="w-full text-xs bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-200"
            >
              <option value="">From: Select source</option>
              {allNodes.map(node => (
                <option key={node.id} value={node.id}>{node.name}</option>
              ))}
            </select>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full text-xs bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-200"
            >
              <option value="">To: Select target</option>
              {allNodes.map(node => (
                <option key={node.id} value={node.id}>{node.name}</option>
              ))}
            </select>

            {tab === 'schedule' && (
              <div>
                <label className="text-xs text-slate-400 block mb-1">Schedule at (ms)</label>
                <input
                  type="number"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(parseInt(e.target.value) || 0)}
                  min="0"
                  step="100"
                  className="w-full text-xs bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-200"
                  placeholder="1000"
                />
                <div className="text-xs text-slate-500 mt-1">
                  Current: {store.simulation.currentTime}ms
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Message..."
                className="flex-1 text-xs bg-slate-700 border border-slate-600 rounded px-2 py-1 text-slate-200 placeholder-slate-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    tab === 'send' ? handleSendMessage() : handleScheduleMessage();
                  }
                }}
              />
              <button
                onClick={tab === 'send' ? handleSendMessage : handleScheduleMessage}
                className={`text-white px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors ${
                  tab === 'send'
                    ? 'bg-cyan-600 hover:bg-cyan-500'
                    : 'bg-purple-600 hover:bg-purple-500'
                }`}
              >
                {tab === 'send' ? <Send size={14} /> : <Clock size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Bar */}
      {latestMessage && !scheduledList && (
        <div className="px-4 py-2 bg-slate-800/50 border-b border-slate-700 text-xs text-slate-300">
          {latestMessage}
        </div>
      )}

      {/* Logs Container */}
      {!scheduledList && (
        <div
          ref={logsContainerRef}
          className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs"
        >
          {store.simulation.events.length === 0 ? (
            <div className="text-slate-500 text-center py-8">
              No events yet. Run a simulation to see logs.
            </div>
          ) : (
            store.simulation.events.map((event, idx) => (
              <div
                key={idx}
                className={`p-3 rounded border-l-4 ${getSeverityColor(
                  event.severity
                )}`}
              >
                <div className="flex items-start gap-2">
                  {getSeverityIcon(event.severity)}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">
                      {event.type.toUpperCase()}
                    </div>
                    <div className="text-xs mt-1 opacity-75">{event.message}</div>
                    <div className="text-xs mt-1 opacity-50">
                      Node: {event.nodeId} | t={event.timestamp}ms
                      {event.waitTime && ` | Wait: ${event.waitTime}ms`}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Footer */}
      {!scheduledList && (
        <div className="h-10 bg-slate-800 border-t border-slate-700 flex items-center px-4 text-xs text-slate-400">
          {store.simulation.events.length} events | {store.messages.length} sent | {scheduledMessages.length} scheduled
        </div>
      )}
    </div>
  );
};

export default LogsPanel;

