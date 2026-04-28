'use client';

import React, { useState, useEffect } from 'react';
import { useGraphStore } from '@/lib/store/useGraphStore';
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface ReplayPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ReplayPanel: React.FC<ReplayPanelProps> = ({ isOpen, onClose }) => {
  const store = useGraphStore();
  const [isReplaying, setIsReplaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1);
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [currentReplayTime, setCurrentReplayTime] = useState(0);

  const events = store.simulation.events;
  const maxTime = events.length > 0 ? Math.max(...events.map((e) => e.timestamp)) : 0;

  useEffect(() => {
    if (!isReplaying || !isOpen) return;

    const interval = setInterval(() => {
      setCurrentReplayTime((prev) => {
        const next = prev + (100 * replaySpeed);
        if (next > maxTime) {
          setIsReplaying(false);
          return maxTime;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isReplaying, replaySpeed, maxTime, isOpen]);

  const filteredEvents = events.filter(
    (e) => e.timestamp <= currentReplayTime
  );

  const toggleReplay = () => {
    if (isReplaying) {
      setIsReplaying(false);
    } else {
      if (currentReplayTime >= maxTime) {
        setCurrentReplayTime(0);
      }
      setIsReplaying(true);
    }
  };

  const resetReplay = () => {
    setIsReplaying(false);
    setCurrentReplayTime(0);
  };

  const skipBackward = () => {
    setCurrentReplayTime(Math.max(0, currentReplayTime - 1000));
  };

  const skipForward = () => {
    setCurrentReplayTime(Math.min(maxTime, currentReplayTime + 1000));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 max-w-2xl w-full max-h-96 overflow-y-auto">
        <h2 className="text-lg font-bold text-white mb-4">Simulation Replay</h2>

        {events.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            No simulation events to replay. Run a simulation first.
          </div>
        ) : (
          <div className="space-y-4">
            {/* Timeline */}
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>{currentReplayTime}ms</span>
                <span>{maxTime}ms</span>
              </div>
              <input
                type="range"
                min="0"
                max={maxTime}
                value={currentReplayTime}
                onChange={(e) => setCurrentReplayTime(parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            {/* Controls */}
            <div className="flex gap-2">
              <button
                onClick={skipBackward}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                title="Skip back 1s"
              >
                <SkipBack size={18} />
              </button>

              <button
                onClick={toggleReplay}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  isReplaying
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isReplaying ? (
                  <>
                    <Pause size={18} />
                    Pause
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    Play
                  </>
                )}
              </button>

              <button
                onClick={resetReplay}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                title="Reset"
              >
                <RotateCcw size={18} />
              </button>

              <button
                onClick={skipForward}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                title="Skip forward 1s"
              >
                <SkipForward size={18} />
              </button>

              <select
                value={replaySpeed}
                onChange={(e) => setReplaySpeed(parseFloat(e.target.value))}
                className="px-3 py-2 bg-slate-700 text-white rounded-lg border-0"
              >
                <option value="0.5">0.5x</option>
                <option value="1">1x</option>
                <option value="2">2x</option>
                <option value="4">4x</option>
              </select>
            </div>

            {/* Events List */}
            <div className="space-y-2 max-h-48 overflow-y-auto">
              <div className="text-sm font-semibold text-slate-300">
                Events ({filteredEvents.length}/{events.length})
              </div>

              {filteredEvents.slice(-10).map((event, idx) => (
                <div
                  key={idx}
                  className={`p-2 rounded text-xs border-l-4 ${
                    event.severity === 'critical'
                      ? 'bg-red-900/30 border-red-700 text-red-200'
                      : event.severity === 'error'
                      ? 'bg-orange-900/30 border-orange-700 text-orange-200'
                      : 'bg-yellow-900/30 border-yellow-700 text-yellow-200'
                  }`}
                >
                  <div className="font-semibold">{event.type}</div>
                  <div className="opacity-75">{event.message}</div>
                  <div className="opacity-50 text-xs mt-1">t={event.timestamp}ms</div>
                </div>
              ))}
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReplayPanel;
