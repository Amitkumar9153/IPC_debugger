import React from 'react';
import { Handle, Position } from 'reactflow';
import { SharedMemoryNode } from '@/lib/types';

interface SharedMemoryNodeComponentProps {
  data: SharedMemoryNode;
  isConnecting?: boolean;
}

const SharedMemoryNodeComponent: React.FC<SharedMemoryNodeComponentProps> = ({
  data,
  isConnecting,
}) => {
  const bgColor = data.color || 'from-cyan-600 to-cyan-800';
  const borderColor = isConnecting ? 'border-yellow-400' : 'border-cyan-500';

  return (
    <div
      className={`px-4 py-3 rounded-lg shadow-lg border-2 ${borderColor} bg-gradient-to-br ${bgColor} text-white w-44 cursor-grab active:cursor-grabbing hover:shadow-xl transition-shadow`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 bg-cyan-300 rounded-full"></div>
        <span className="text-xs font-semibold uppercase tracking-wider">
          Shared Memory
        </span>
      </div>
      <div className="text-sm font-bold truncate">{data.name}</div>
      
      {/* Memory representation */}
      <div className="mt-2 space-y-1">
        <div className="flex justify-between text-xs opacity-75">
          <span>Size:</span>
          <span>{(data.size / 1024).toFixed(2)} KB</span>
        </div>
        <div className="bg-black/20 rounded h-2">
          <div className="bg-gradient-to-r from-cyan-300 to-blue-400 h-full w-full rounded"></div>
        </div>
      </div>

      {/* Handles for connections */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
};

export default SharedMemoryNodeComponent;
