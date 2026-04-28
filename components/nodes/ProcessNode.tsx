import React from 'react';
import { Handle, Position } from 'reactflow';
import { ProcessNode } from '@/lib/types';

interface ProcessNodeComponentProps {
  data: ProcessNode;
  isConnecting?: boolean;
}

const ProcessNodeComponent: React.FC<ProcessNodeComponentProps> = ({
  data,
  isConnecting,
}) => {
  const bgColor = data.color || 'from-blue-600 to-blue-800';
  const borderColor = isConnecting ? 'border-yellow-400' : 'border-blue-500';

  return (
    <div
      className={`px-4 py-3 rounded-lg shadow-lg border-2 ${borderColor} bg-gradient-to-br ${bgColor} text-white w-40 cursor-grab active:cursor-grabbing hover:shadow-xl transition-shadow`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-xs font-semibold uppercase tracking-wider">
          Process
        </span>
      </div>
      <div className="text-sm font-bold truncate">{data.name}</div>
      <div className="text-xs opacity-75 mt-1">PID: {data.pid}</div>
      {data.description && (
        <div className="text-xs opacity-60 mt-2 line-clamp-2">
          {data.description}
        </div>
      )}

      {/* Handles for connections */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Right} />
      <Handle type="target" position={Position.Left} />
    </div>
  );
};

export default ProcessNodeComponent;
