'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { BarChart3, AlertCircle, Clock, Zap, TrendingUp } from 'lucide-react';
import RealTimeChart from './RealTimeChart';

const ChartsPanel: React.FC = () => {
  const store = useGraphStore();
  const [eventHistory, setEventHistory] = useState<{ time: number; count: number }[]>([]);

  // Track event count over time
  useEffect(() => {
    if (!store.simulation.isRunning) {
      setEventHistory([]);
      return;
    }

    if (store.simulation.isPaused) return;

    setEventHistory((prev) => {
      const newEntry = {
        time: store.simulation.currentTime,
        count: store.simulation.events.length,
      };
      const updated = [...prev, newEntry];
      return updated.slice(-100); // Keep last 100 data points
    });
  }, [store.simulation.currentTime, store.simulation.events.length, store.simulation.isRunning, store.simulation.isPaused]);

  const eventStats = useMemo(() => {
    const stats = {
      deadlock: 0,
      'race-condition': 0,
      'queue-overflow': 0,
      starvation: 0,
      blocking: 0,
    };

    store.simulation.events.forEach((event) => {
      if (event.type in stats) {
        stats[event.type]++;
      }
    });

    return stats;
  }, [store.simulation.events]);

  const severityStats = useMemo(() => {
    return {
      critical: store.simulation.events.filter(
        (e) => e.severity === 'critical'
      ).length,
      error: store.simulation.events.filter(
        (e) => e.severity === 'error'
      ).length,
      warning: store.simulation.events.filter(
        (e) => e.severity === 'warning'
      ).length,
    };
  }, [store.simulation.events]);

  const waitTimeStats = useMemo(() => {
    const stats: Record<string, number> = {};
    store.simulation.events.forEach((event) => {
      if (event.waitTime && event.waitTime > 0) {
        const nodeId = event.nodeId;
        stats[nodeId] = (stats[nodeId] || 0) + event.waitTime;
      }
    });
    return stats;
  }, [store.simulation.events]);

  const blockedResources = useMemo(() => {
    const resources: Record<string, number> = {};
    store.simulation.events.forEach((event) => {
      if (event.resourceBlocked) {
        event.resourceBlocked.forEach((resource) => {
          resources[resource] = (resources[resource] || 0) + 1;
        });
      }
    });
    return resources;
  }, [store.simulation.events]);

  const maxCount = Math.max(...Object.values(eventStats), 1);
  const maxWaitTime = Math.max(...Object.values(waitTimeStats), 1);
  const maxBlocked = Math.max(...Object.values(blockedResources), 1);

  const avgWaitTime = useMemo(() => {
    const times = Object.values(waitTimeStats);
    return times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  }, [waitTimeStats]);

  return (
    <div className="space-y-6">
      {/* Real-Time Event Graph */}
      {store.simulation.isRunning && (
        <div>
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <TrendingUp size={16} />
            Real-Time Event Tracking
          </h3>
          <RealTimeChart title="Events Over Time" color="#06b6d4" />
        </div>
      )}

      {/* Event Types Chart */}
      <div>
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <BarChart3 size={16} />
          Events by Type
        </h3>

        <div className="space-y-2">
          {Object.entries(eventStats).map(([type, count]) => (
            <div key={type}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 capitalize">{type}</span>
                <span className="text-slate-400 font-semibold">{count}</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    type === 'deadlock'
                      ? 'bg-gradient-to-r from-red-600 to-red-400'
                      : type === 'starvation'
                      ? 'bg-gradient-to-r from-orange-600 to-orange-400'
                      : type === 'blocking'
                      ? 'bg-gradient-to-r from-yellow-600 to-yellow-400'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                  }`}
                  style={{ width: `${(count / maxCount) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wait Time Analysis */}
      {Object.keys(waitTimeStats).length > 0 && (
        <div className="pt-4 border-t border-slate-700">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Clock size={16} />
            Wait Time Analysis
          </h3>

          <div className="space-y-2">
            {Object.entries(waitTimeStats)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(([nodeId, waitTime]) => (
                <div key={nodeId}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 truncate">{nodeId.slice(0, 12)}...</span>
                    <span className="text-slate-400 font-semibold">{waitTime}ms</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-purple-400 h-full transition-all"
                      style={{ width: `${(waitTime / maxWaitTime) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            <div className="text-xs text-slate-400 pt-2 border-t border-slate-700 mt-2">
              Avg Wait: <span className="text-purple-400 font-semibold">{avgWaitTime}ms</span>
            </div>
          </div>
        </div>
      )}

      {/* Blocked Resources */}
      {Object.keys(blockedResources).length > 0 && (
        <div className="pt-4 border-t border-slate-700">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <AlertCircle size={16} />
            Blocked Resources
          </h3>

          <div className="space-y-2">
            {Object.entries(blockedResources)
              .sort((a, b) => b[1] - a[1])
              .map(([resource, count]) => (
                <div key={resource}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300 truncate">{resource.slice(0, 16)}...</span>
                    <span className="text-slate-400 font-semibold">{count}x blocked</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-red-600 to-red-400 h-full transition-all"
                      style={{ width: `${(count / maxBlocked) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Severity Distribution */}
      <div className="pt-4 border-t border-slate-700">
        <h3 className="text-sm font-bold text-white mb-3">Severity Distribution</h3>

        <div className="grid grid-cols-3 gap-2">
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-3">
            <div className="text-xs text-red-300 font-semibold uppercase mb-1">
              Critical
            </div>
            <div className="text-2xl font-bold text-red-400">
              {severityStats.critical}
            </div>
          </div>

          <div className="bg-orange-900/20 border border-orange-700 rounded-lg p-3">
            <div className="text-xs text-orange-300 font-semibold uppercase mb-1">
              Error
            </div>
            <div className="text-2xl font-bold text-orange-400">
              {severityStats.error}
            </div>
          </div>

          <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3">
            <div className="text-xs text-yellow-300 font-semibold uppercase mb-1">
              Warning
            </div>
            <div className="text-2xl font-bold text-yellow-400">
              {severityStats.warning}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="pt-4 border-t border-slate-700">
        <h3 className="text-sm font-bold text-white mb-3">Simulation Timeline</h3>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
          <div className="flex justify-between text-xs mb-2">
            <span className="text-slate-400">Time: {store.simulation.currentTime}ms</span>
            <span className="text-slate-400">
              {store.simulation.isRunning
                ? store.simulation.isPaused
                  ? 'Paused'
                  : 'Running'
                : 'Stopped'}
            </span>
          </div>

          <div className="w-full bg-slate-700 rounded-full h-1 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full"
              style={{ width: `${Math.min((store.simulation.currentTime / 10000) * 100, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Deadlock Alert */}
      {eventStats.deadlock > 0 && (
        <div className="pt-4 border-t border-slate-700 bg-red-900/20 border border-red-700 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-red-300 mb-1">
                ⚠️ Deadlock Detected!
              </h4>
              <p className="text-xs text-red-200">
                {eventStats.deadlock} potential deadlock{eventStats.deadlock > 1 ? 's' : ''} detected in the system. Check the logs for details.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartsPanel;
