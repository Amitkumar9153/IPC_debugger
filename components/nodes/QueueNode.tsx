import React from 'react';
import { Handle, Position } from 'reactflow';
import { QueueNode } from '@/lib/types';

interface QueueNodeComponentProps {
  data: QueueNode;
  isConnecting?: boolean;
}

const QueueNodeComponent: React.FC<QueueNodeComponentProps> = ({
  data,
  isConnecting,
}) => {
  const bgColor = data.color || 'from-purple-600 to-purple-800';
  const borderColor = isConnecting ? 'border-yellow-400' : 'border-purple-500';
  const fillPercentage = (data.currentSize / data.capacity) * 100;
  const isFull = fillPercentage >= 100;

  return (
    <div
      className={`px-4 py-3 rounded-lg shadow-lg border-2 ${borderColor} bg-gradient-to-br ${bgColor} text-white w-44 cursor-grab active:cursor-grabbing hover:shadow-xl transition-shadow`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-3 h-3 rounded-full ${isFull ? 'bg-red-400 animate-pulse' : 'bg-orange-400'}`}></div>
        <span className="text-xs font-semibold uppercase tracking-wider">
          Queue
        </span>
      </div>
      <div className="text-sm font-bold truncate">{data.name}</div>
      
      {/* Queue fill indicator */}
      <div className="mt-2 bg-black/20 rounded h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-orange-400 to-red-500 h-full transition-all duration-300"
          style={{ width: `${fillPercentage}%` }}
        ></div>
      </div>

      <div className="text-xs opacity-75 mt-2 text-center">
        {data.currentSize}/{data.capacity}
      </div>

      {/* Handles for connections */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
};

export default QueueNodeComponent;
