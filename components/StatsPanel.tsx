'use client';

import React, { useEffect, useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Activity, AlertCircle, Zap, BarChart3 } from 'lucide-react';

const StatsPanel: React.FC = () => {
  const store = useGraphStore();
  const [criticalCount, setCriticalCount] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  useEffect(() => {
    const critical = store.simulation.events.filter(
      (e) => e.severity === 'critical'
    ).length;
    const error = store.simulation.events.filter(
      (e) => e.severity === 'error'
    ).length;
    const warning = store.simulation.events.filter(
      (e) => e.severity === 'warning'
    ).length;

    setCriticalCount(critical);
    setErrorCount(error);
    setWarningCount(warning);
  }, [store.simulation.events]);

  const stats = [
    {
      label: 'Nodes',
      value: store.nodes.length,
      icon: Zap,
      color: 'text-blue-400',
    },
    {
      label: 'Connections',
      value: store.connections.length,
      icon: Activity,
      color: 'text-cyan-400',
    },
    {
      label: 'Critical',
      value: criticalCount,
      icon: AlertCircle,
      color: 'text-red-400',
    },
    {
      label: 'Warnings',
      value: warningCount,
      icon: AlertCircle,
      color: 'text-yellow-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-slate-800/50 border border-slate-700 rounded-lg p-3"
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} className={stat.color} />
              <span className="text-xs font-semibold text-slate-300 uppercase">
                {stat.label}
              </span>
            </div>
            <div className="text-2xl font-bold text-white">{stat.value}</div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsPanel;
