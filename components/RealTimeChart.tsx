'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';

interface DataPoint {
  time: number;
  value: number;
}

interface RealTimeChartProps {
  title: string;
  color: string;
  maxDataPoints?: number;
}

const RealTimeChart: React.FC<RealTimeChartProps> = ({
  title,
  color,
  maxDataPoints = 50,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const store = useGraphStore();
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);

  useEffect(() => {
    if (!store.simulation.isRunning || store.simulation.isPaused) return;

    // Add new data point
    const newPoint: DataPoint = {
      time: store.simulation.currentTime,
      value: store.simulation.events.length,
    };

    setDataPoints((prev) => {
      const updated = [...prev, newPoint];
      return updated.slice(-maxDataPoints);
    });
  }, [store.simulation.currentTime, store.simulation.events.length, store.simulation.isRunning, store.simulation.isPaused, maxDataPoints]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background grid
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = (width / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = (height / 5) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    if (dataPoints.length < 2) return;

    // Find min and max values
    const values = dataPoints.map((p) => p.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    dataPoints.forEach((point, index) => {
      const x = (index / (maxDataPoints - 1)) * width;
      const normalizedValue = (point.value - minValue) / range;
      const y = height - normalizedValue * height;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Draw points
    ctx.fillStyle = color;
    dataPoints.forEach((point, index) => {
      const x = (index / (maxDataPoints - 1)) * width;
      const normalizedValue = (point.value - minValue) / range;
      const y = height - normalizedValue * height;

      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw current value
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(`Current: ${values[values.length - 1]}`, 10, 20);
    ctx.fillText(`Max: ${maxValue}`, 10, 35);
  }, [dataPoints, color, maxDataPoints]);

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
      <h4 className="text-xs font-semibold text-slate-300 mb-2">{title}</h4>
      <canvas
        ref={canvasRef}
        width={300}
        height={120}
        className="w-full"
        style={{ imageRendering: 'crisp-edges' }}
      />
    </div>
  );
};

export default RealTimeChart;
