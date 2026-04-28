'use client';

import React, { useCallback, useRef, useState, useMemo } from 'react';
import ReactFlow, {
  Node as FlowNode,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Controls,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';
import ProcessNodeComponent from '@/components/nodes/ProcessNode';
import QueueNodeComponent from '@/components/nodes/QueueNode';
import SharedMemoryNodeComponent from '@/components/nodes/SharedMemoryNode';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Node, Connection as IPCConnection } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// Define nodeTypes outside component to prevent recreation
const nodeTypes = {
  process: ProcessNodeComponent,
  queue: QueueNodeComponent,
  memory: SharedMemoryNodeComponent,
};

interface CanvasProps {
  onNodeAdd?: (node: Node) => void;
  onFlowNodesChange?: React.Dispatch<React.SetStateAction<FlowNode[]>>;
}

const Canvas: React.FC<CanvasProps> = ({ onNodeAdd, onFlowNodesChange }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  
  const store = useGraphStore();

  // Convert store nodes to React Flow nodes
  const convertStoreNodesToFlow = useCallback(() => {
    return store.nodes.map((node) => ({
      id: node.id,
      data: node,
      position: { x: node.x, y: node.y },
      type: node.type,
    }));
  }, [store.nodes]);

  // Convert store connections to React Flow edges
  const convertStoreConnectionsToEdges = useCallback(() => {
    return store.connections.map((conn) => ({
      id: conn.id,
      source: conn.source,
      target: conn.target,
      animated: store.simulation.isRunning,
    }));
  }, [store.connections, store.simulation.isRunning]);

  // Sync store nodes with React Flow nodes - only sync when store changes
  React.useEffect(() => {
    setNodes(convertStoreNodesToFlow());
  }, [store.nodes, setNodes, convertStoreNodesToFlow]);

  // Sync edges when connections or simulation state changes
  React.useEffect(() => {
    setEdges(convertStoreConnectionsToEdges());
  }, [store.connections, store.simulation.isRunning, setEdges, convertStoreConnectionsToEdges]);

  // Handle node changes (position, selection, etc.) and sync back to store
  const handleNodesChange = useCallback(
    (changes: any) => {
      onNodesChange(changes);
      
      // Sync position changes back to store
      changes.forEach((change: any) => {
        if (change.type === 'position' && change.position) {
          store.moveNode(change.id, change.position.x, change.position.y);
        }
      });
    },
    [onNodesChange, store]
  );

  React.useEffect(() => {
    if (onFlowNodesChange) {
      onFlowNodesChange(nodes);
    }
  }, [nodes, onFlowNodesChange]);

  const onConnect = useCallback(
    (connection: Connection) => {
      const newConnection: IPCConnection = {
        id: uuidv4(),
        source: connection.source!,
        target: connection.target!,
        sourcePort: connection.sourceHandle || undefined,
        targetPort: connection.targetHandle || undefined,
      };
      store.addConnection(newConnection);
    },
    [store]
  );

  const handleNodeDragStop = useCallback(
    (event: React.DragEvent, node: FlowNode) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      store.moveNode(node.id, x, y);
    },
    [store]
  );

  // Context menu for adding nodes
  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Show a simple menu - in a real app, this would be a proper context menu
      const nodeType = prompt('Enter node type (process/queue/memory):');
      if (!nodeType) return;

      if (!['process', 'queue', 'memory'].includes(nodeType)) {
        alert('Invalid node type');
        return;
      }

      const nodeName = prompt('Enter node name:');
      if (!nodeName) return;

      let newNode: Node;

      if (nodeType === 'process') {
        const pid = Math.floor(Math.random() * 9999) + 1000;
        newNode = {
          id: uuidv4(),
          type: 'process',
          name: nodeName,
          pid,
          x,
          y,
          color: 'from-blue-600 to-blue-800',
        };
      } else if (nodeType === 'queue') {
        const capacity = parseInt(prompt('Enter queue capacity (e.g., 100):') || '100');
        newNode = {
          id: uuidv4(),
          type: 'queue',
          name: nodeName,
          capacity,
          currentSize: 0,
          x,
          y,
          color: 'from-purple-600 to-purple-800',
        };
      } else {
        const size = parseInt(prompt('Enter memory size in bytes (e.g., 4096):') || '4096');
        newNode = {
          id: uuidv4(),
          type: 'memory',
          name: nodeName,
          size,
          x,
          y,
          color: 'from-cyan-600 to-cyan-800',
        };
      }

      store.addNode(newNode);
      onNodeAdd?.(newNode);
    },
    [store, onNodeAdd]
  );

  return (
    <div
      ref={canvasRef}
      className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative"
      onContextMenu={handleContextMenu}
      style={{
        backgroundImage: `
          linear-gradient(to right, rgba(71, 85, 105, 0.1) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(71, 85, 105, 0.1) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls />
        <MiniMap
          maskColor="rgb(226, 232, 240, 0.5)"
          className="!bg-slate-800 border border-slate-700"
        />
      </ReactFlow>
    </div>
  );
};

export default Canvas;
