'use client';

import React, { useRef } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Download, Upload } from 'lucide-react';

interface ExportImportPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ExportImportPanel: React.FC<ExportImportPanelProps> = ({
  isOpen,
  onClose,
}) => {
  const store = useGraphStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportToJSON = () => {
    const data = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      graph: {
        nodes: store.nodes,
        connections: store.connections,
      },
      simulation: {
        events: store.simulation.events,
        timestamp: store.simulation.currentTime,
      },
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ipc-graph-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportToCSV = () => {
    const rows: string[] = [];
    rows.push('Type,ID,Name,Details');

    store.nodes.forEach((node) => {
      if (node.type === 'process') {
        rows.push(`Process,${node.id},${node.name},PID: ${node.pid}`);
      } else if (node.type === 'queue') {
        rows.push(
          `Queue,${node.id},${node.name},Capacity: ${node.capacity}`
        );
      } else if (node.type === 'memory') {
        rows.push(
          `Memory,${node.id},${node.name},Size: ${node.size} bytes`
        );
      }
    });

    rows.push('---');
    store.connections.forEach((conn) => {
      rows.push(`Connection,${conn.id},${conn.source} -> ${conn.target},`);
    });

    const csv = rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ipc-graph-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);

        if (data.graph) {
          store.clear();
          data.graph.nodes.forEach((node: any) => {
            store.addNode(node);
          });
          data.graph.connections.forEach((conn: any) => {
            store.addConnection(conn);
          });
        }

        alert('Graph imported successfully!');
        onClose();
      } catch (error) {
        alert('Failed to import graph. Invalid file format.');
        console.error(error);
      }
    };

    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-md w-full">
        <h2 className="text-lg font-bold text-white mb-4">
          Export/Import Graph
        </h2>

        <div className="space-y-3">
          <button
            onClick={exportToJSON}
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 justify-center"
          >
            <Download size={16} />
            Export as JSON
          </button>

          <button
            onClick={exportToCSV}
            className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 justify-center"
          >
            <Download size={16} />
            Export as CSV
          </button>

          <div className="pt-3 border-t border-slate-700">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 justify-center"
            >
              <Upload size={16} />
              Import from JSON
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportImportPanel;
