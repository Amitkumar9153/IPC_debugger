'use client';

import React, { useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Node } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { Play, AlertTriangle, Lock, Clock, Layers, Zap, X } from 'lucide-react';

interface DemoScenariosProps {
  isOpen: boolean;
  onClose: () => void;
}

const DemoScenarios: React.FC<DemoScenariosProps> = ({ isOpen, onClose }) => {
  const store = useGraphStore();
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  const scenarios = [
    {
      id: 'deadlock',
      name: 'Deadlock Scenario',
      icon: Lock,
      color: 'from-red-600 to-red-800',
      description: 'Circular dependency causing deadlock (A→B→C→A)',
      difficulty: 'Critical',
    },
    {
      id: 'starvation',
      name: 'Process Starvation',
      icon: Clock,
      color: 'from-orange-600 to-orange-800',
      description: 'Low-priority process waiting indefinitely',
      difficulty: 'High',
    },
    {
      id: 'queue-overflow',
      name: 'Queue Overflow',
      icon: Layers,
      color: 'from-yellow-600 to-yellow-800',
      description: 'Message queue exceeding capacity',
      difficulty: 'Medium',
    },
    {
      id: 'blocking',
      name: 'Resource Blocking',
      icon: AlertTriangle,
      color: 'from-purple-600 to-purple-800',
      description: 'Multiple processes competing for resources',
      difficulty: 'Medium',
    },
    {
      id: 'complex',
      name: 'Complex System',
      icon: Zap,
      color: 'from-cyan-600 to-cyan-800',
      description: 'Large system with multiple issues',
      difficulty: 'Expert',
    },
  ];

  const loadDeadlockScenario = () => {
    store.clear();

    const processA: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-A',
      pid: 1001,
      x: 150,
      y: 100,
      color: 'from-blue-600 to-blue-800',
    };

    const processB: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-B',
      pid: 1002,
      x: 400,
      y: 100,
      color: 'from-blue-600 to-blue-800',
    };

    const processC: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-C',
      pid: 1003,
      x: 275,
      y: 280,
      color: 'from-blue-600 to-blue-800',
    };

    const memoryA: Node = {
      id: uuidv4(),
      type: 'memory',
      name: 'SharedMem-1',
      size: 2048,
      x: 150,
      y: 280,
      color: 'from-cyan-600 to-cyan-800',
    };

    store.addNode(processA);
    store.addNode(processB);
    store.addNode(processC);
    store.addNode(memoryA);

    // Create circular dependency: A→B→C→A
    store.addConnection({ id: uuidv4(), source: processA.id, target: processB.id });
    store.addConnection({ id: uuidv4(), source: processB.id, target: processC.id });
    store.addConnection({ id: uuidv4(), source: processC.id, target: processA.id });
    store.addConnection({ id: uuidv4(), source: processA.id, target: memoryA.id });
  };

  const loadStarvationScenario = () => {
    store.clear();

    const highPriority: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'High-Priority',
      pid: 2001,
      x: 100,
      y: 100,
      color: 'from-blue-600 to-blue-800',
    };

    const lowPriority: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Low-Priority',
      pid: 2002,
      x: 100,
      y: 250,
      color: 'from-blue-600 to-blue-800',
    };

    const queue: Node = {
      id: uuidv4(),
      type: 'queue',
      name: 'Priority-Queue',
      capacity: 50,
      currentSize: 0,
      x: 350,
      y: 175,
      color: 'from-purple-600 to-purple-800',
    };

    const resource: Node = {
      id: uuidv4(),
      type: 'memory',
      name: 'Shared-Resource',
      size: 1024,
      x: 600,
      y: 175,
      color: 'from-cyan-600 to-cyan-800',
    };

    store.addNode(highPriority);
    store.addNode(lowPriority);
    store.addNode(queue);
    store.addNode(resource);

    store.addConnection({ id: uuidv4(), source: highPriority.id, target: queue.id });
    store.addConnection({ id: uuidv4(), source: lowPriority.id, target: queue.id });
    store.addConnection({ id: uuidv4(), source: queue.id, target: resource.id });
  };

  const loadQueueOverflowScenario = () => {
    store.clear();

    const producer1: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Producer-1',
      pid: 3001,
      x: 100,
      y: 80,
      color: 'from-blue-600 to-blue-800',
    };

    const producer2: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Producer-2',
      pid: 3002,
      x: 100,
      y: 200,
      color: 'from-blue-600 to-blue-800',
    };

    const producer3: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Producer-3',
      pid: 3003,
      x: 100,
      y: 320,
      color: 'from-blue-600 to-blue-800',
    };

    const smallQueue: Node = {
      id: uuidv4(),
      type: 'queue',
      name: 'Small-Queue',
      capacity: 20,
      currentSize: 0,
      x: 350,
      y: 200,
      color: 'from-purple-600 to-purple-800',
    };

    const consumer: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Slow-Consumer',
      pid: 3004,
      x: 600,
      y: 200,
      color: 'from-blue-600 to-blue-800',
    };

    store.addNode(producer1);
    store.addNode(producer2);
    store.addNode(producer3);
    store.addNode(smallQueue);
    store.addNode(consumer);

    store.addConnection({ id: uuidv4(), source: producer1.id, target: smallQueue.id });
    store.addConnection({ id: uuidv4(), source: producer2.id, target: smallQueue.id });
    store.addConnection({ id: uuidv4(), source: producer3.id, target: smallQueue.id });
    store.addConnection({ id: uuidv4(), source: smallQueue.id, target: consumer.id });
  };

  const loadBlockingScenario = () => {
    store.clear();

    const process1: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-1',
      pid: 4001,
      x: 100,
      y: 100,
      color: 'from-blue-600 to-blue-800',
    };

    const process2: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-2',
      pid: 4002,
      x: 100,
      y: 250,
      color: 'from-blue-600 to-blue-800',
    };

    const process3: Node = {
      id: uuidv4(),
      type: 'process',
      name: 'Process-3',
      pid: 4003,
      x: 100,
      y: 400,
      color: 'from-blue-600 to-blue-800',
    };

    const sharedMem: Node = {
      id: uuidv4(),
      type: 'memory',
      name: 'Shared-Memory',
      size: 4096,
      x: 400,
      y: 250,
      color: 'from-cyan-600 to-cyan-800',
    };

    store.addNode(process1);
    store.addNode(process2);
    store.addNode(process3);
    store.addNode(sharedMem);

    store.addConnection({ id: uuidv4(), source: process1.id, target: sharedMem.id });
    store.addConnection({ id: uuidv4(), source: process2.id, target: sharedMem.id });
    store.addConnection({ id: uuidv4(), source: process3.id, target: sharedMem.id });
  };

  const loadComplexScenario = () => {
    store.clear();

    // Create a complex system with multiple processes, queues, and memory
    const nodes: Node[] = [];

    // Processes
    for (let i = 0; i < 6; i++) {
      nodes.push({
        id: uuidv4(),
        type: 'process',
        name: `Process-${i + 1}`,
        pid: 5000 + i,
        x: 100 + (i % 3) * 250,
        y: 80 + Math.floor(i / 3) * 200,
        color: 'from-blue-600 to-blue-800',
      });
    }

    // Queues
    for (let i = 0; i < 3; i++) {
      nodes.push({
        id: uuidv4(),
        type: 'queue',
        name: `Queue-${i + 1}`,
        capacity: 30 + i * 20,
        currentSize: 0,
        x: 200 + i * 200,
        y: 350,
        color: 'from-purple-600 to-purple-800',
      });
    }

    // Memory
    for (let i = 0; i < 2; i++) {
      nodes.push({
        id: uuidv4(),
        type: 'memory',
        name: `Memory-${i + 1}`,
        size: 2048 * (i + 1),
        x: 250 + i * 300,
        y: 500,
        color: 'from-cyan-600 to-cyan-800',
      });
    }

    nodes.forEach((node) => store.addNode(node));

    // Create complex connections
    const processes = nodes.filter((n) => n.type === 'process');
    const queues = nodes.filter((n) => n.type === 'queue');
    const memories = nodes.filter((n) => n.type === 'memory');

    // Connect processes to queues
    processes.forEach((proc, i) => {
      const queueIdx = i % queues.length;
      store.addConnection({
        id: uuidv4(),
        source: proc.id,
        target: queues[queueIdx].id,
      });
    });

    // Connect queues to memory
    queues.forEach((queue, i) => {
      const memIdx = i % memories.length;
      store.addConnection({
        id: uuidv4(),
        source: queue.id,
        target: memories[memIdx].id,
      });
    });

    // Add some circular dependencies
    store.addConnection({
      id: uuidv4(),
      source: processes[0].id,
      target: processes[3].id,
    });
    store.addConnection({
      id: uuidv4(),
      source: processes[3].id,
      target: processes[0].id,
    });
  };

  const loadScenario = (scenarioId: string) => {
    setSelectedScenario(scenarioId);

    switch (scenarioId) {
      case 'deadlock':
        loadDeadlockScenario();
        break;
      case 'starvation':
        loadStarvationScenario();
        break;
      case 'queue-overflow':
        loadQueueOverflowScenario();
        break;
      case 'blocking':
        loadBlockingScenario();
        break;
      case 'complex':
        loadComplexScenario();
        break;
    }

    setTimeout(() => {
      onClose();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Demo Scenarios</h2>
            <p className="text-sm text-slate-400">
              Load pre-configured IPC scenarios to explore different issues
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scenarios Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenarios.map((scenario) => {
              const Icon = scenario.icon;
              return (
                <div
                  key={scenario.id}
                  className={`bg-slate-800 border-2 rounded-lg p-6 cursor-pointer transition-all hover:scale-105 ${
                    selectedScenario === scenario.id
                      ? 'border-cyan-500 shadow-lg shadow-cyan-500/20'
                      : 'border-slate-700 hover:border-slate-600'
                  }`}
                  onClick={() => loadScenario(scenario.id)}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-lg bg-gradient-to-br ${scenario.color} flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon size={24} className="text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-white mb-1">
                        {scenario.name}
                      </h3>
                      <p className="text-sm text-slate-400 mb-3">
                        {scenario.description}
                      </p>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            scenario.difficulty === 'Critical'
                              ? 'bg-red-900/50 text-red-300'
                              : scenario.difficulty === 'High'
                              ? 'bg-orange-900/50 text-orange-300'
                              : scenario.difficulty === 'Expert'
                              ? 'bg-purple-900/50 text-purple-300'
                              : 'bg-yellow-900/50 text-yellow-300'
                          }`}
                        >
                          {scenario.difficulty}
                        </span>
                        <button
                          className="ml-auto px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded transition-colors flex items-center gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            loadScenario(scenario.id);
                          }}
                        >
                          <Play size={12} />
                          Load
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Instructions */}
          <div className="mt-6 bg-blue-900/20 border border-blue-700 rounded-lg p-4">
            <h4 className="text-sm font-bold text-blue-300 mb-2">
              💡 How to Use Demo Scenarios
            </h4>
            <ul className="text-xs text-blue-200 space-y-1">
              <li>• Click on any scenario card to load it</li>
              <li>• Click the "Start" button to begin the simulation</li>
              <li>• Watch the "Charts" panel for real-time visualizations</li>
              <li>• Check the "Logs" panel to see detected issues</li>
              <li>• Use "Stop" button to reset and try another scenario</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-800 border-t border-slate-700 p-4 flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Select a scenario to explore different IPC issues
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoScenarios;
