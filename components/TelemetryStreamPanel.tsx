'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  TerminalIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  CaretRightIcon,
  CheckCircleIcon,
} from '@phosphor-icons/react';
import { RawLog, CriticalAlert } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

interface TelemetryStreamPanelProps {
  logs: RawLog[];
  alerts: CriticalAlert[];
  onClearBuffer: () => void;
  onSelectLog: (log: RawLog) => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

type StreamFilter = 'all' | '500' | '429' | 'dispatched';

export function TelemetryStreamPanel({
  logs,
  alerts,
  onClearBuffer,
  onSelectLog,
  isPaused,
}: TelemetryStreamPanelProps) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<StreamFilter>('all');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [frozenLogs, setFrozenLogs] = useState<RawLog[]>([]);
  const [prevPaused, setPrevPaused] = useState(isPaused);

  // Freeze the buffer at the moment the stream is paused (React docs "adjusting state on prop change" pattern)
  if (isPaused !== prevPaused) {
    setPrevPaused(isPaused);
    if (isPaused) {
      setFrozenLogs(logs);
    }
  }

  const displayedLogs = isPaused ? frozenLogs : logs;

  // Auto-scroll on stream arrival
  useEffect(() => {
    if (!isPaused && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedLogs, isPaused]);

  const dispatchedLogIds = new Set(alerts.map((a) => a.id));

  const filteredLogs = displayedLogs.filter((log) => {
    if (activeFilter === '500' && log.errorCode < 500) return false;
    if (activeFilter === '429' && log.errorCode !== 429) return false;
    if (activeFilter === 'dispatched' && !dispatchedLogIds.has(log.id)) return false;

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      log.serviceName.toLowerCase().includes(q) ||
      log.message.toLowerCase().includes(q) ||
      log.errorCode.toString().includes(q)
    );
  });

  const getErrorCodeBadge = (code: number) => {
    if (code >= 500) {
      return 'bg-red-500/20 text-red-400 border border-red-500/30 font-bold';
    }
    if (code === 429) {
      return 'bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold';
    }
    return 'bg-[#84CC16]/20 text-[#84CC16] border border-[#84CC16]/30 font-bold';
  };

  const visibleLogs = filteredLogs.slice(-40);

  return (
    <div className="h-[520px] flex flex-col glass-panel rounded-lg overflow-hidden border border-white/10 relative select-none">
      {/* Top Terminal Bar */}
      <div className="p-4 border-b border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-black/40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#84CC16]/20 border border-[#84CC16]/30 flex items-center justify-center text-[#84CC16]">
            <TerminalIcon size={20} weight="bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">Telemetry Ingest Buffer</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-[#84CC16] font-mono font-semibold border border-white/10">
                {filteredLogs.length} LOGS
              </span>
            </div>
            <p className="text-[11px] text-[#D1D1D6]">Real-time error trace stream &amp; attenuation filter</p>
          </div>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56 flex items-center">
            <MagnifyingGlassIcon size={16} weight="bold" className="absolute left-3 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter logs or services..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#84CC16] font-mono"
            />
          </div>

          <button
            onClick={() => {
              cyberAudio.playClick();
              onClearBuffer();
            }}
            className="p-2 rounded-lg border border-white/10 bg-black/40 hover:bg-red-500/10 text-red-400 transition-colors"
            title="Clear Ingest Buffer"
          >
            <TrashIcon size={18} weight="bold" />
          </button>
        </div>
      </div>

      {/* Filter Segmented Pills */}
      <div className="px-4 py-2 border-b border-white/10 bg-black/20 flex items-center gap-2 overflow-x-auto">
        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mr-1">Filter:</span>
        {(['all', '500', '429', 'dispatched'] as StreamFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => {
              cyberAudio.playClick();
              setActiveFilter(f);
            }}
            className={`px-3 py-1 rounded text-xs font-mono font-medium transition-all ${
              activeFilter === f
                ? 'bg-[#84CC16] text-[#080A09] font-bold shadow-[0_0_8px_rgba(132,204,22,0.4)]'
                : 'bg-black/40 text-[#D1D1D6] hover:bg-white/5 hover:text-white border border-white/10'
            }`}
          >
            {f === 'all' && 'All Ingest'}
            {f === '500' && 'Critical 500+'}
            {f === '429' && 'Rate Limit 429'}
            {f === 'dispatched' && 'Dispatched Alerts'}
          </button>
        ))}
      </div>

      {/* Stream Buffer List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-black/30 divide-y divide-white/5 font-mono text-xs">
        {visibleLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 py-12">
            <TerminalIcon size={36} weight="bold" className="opacity-30 mb-2" />
            <p className="text-xs">No telemetry entries match the active filter</p>
          </div>
        ) : (
          visibleLogs.map((log) => {
            const isDispatched = dispatchedLogIds.has(log.id);
            const timeStr = new Date(log.timestamp).toLocaleTimeString('en-US', {
              hour12: false,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              fractionalSecondDigits: 3,
            });

            return (
              <div
                key={log.id}
                onClick={() => {
                  cyberAudio.playClick();
                  onSelectLog(log);
                }}
                className={`group flex items-center justify-between p-3 transition-colors cursor-pointer ${
                  isDispatched
                    ? 'bg-[#84CC16]/5 hover:bg-[#84CC16]/10'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 pr-3">
                  <span className="text-[11px] text-zinc-400 shrink-0 font-mono">{timeStr}</span>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-mono shrink-0 ${getErrorCodeBadge(
                      log.errorCode
                    )}`}
                  >
                    {log.errorCode}
                  </span>

                  <span className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-zinc-300 border border-white/10 font-bold font-mono shrink-0">
                    [{log.serviceName}]
                  </span>

                  <span className="truncate text-zinc-200 text-xs font-mono">{log.message}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isDispatched ? (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#84CC16]/20 text-[#84CC16] border border-[#84CC16]/40 font-bold flex items-center gap-1">
                      <CheckCircleIcon size={12} weight="bold" />
                      DISPATCHED
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#64748B] border border-white/10 font-bold">
                      SUPPRESSED (duplicate)
                    </span>
                  )}
                  <CaretRightIcon size={16} weight="bold" className="text-zinc-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Terminal Footer Status */}
      <div className="p-3 border-t border-white/10 bg-black/40 flex items-center justify-between text-[10px] text-[#D1D1D6] font-mono">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-500' : 'bg-[#84CC16] text-[#84CC16] animate-status-pulse'}`} />
          <span>{isPaused ? 'BUFFER PAUSED' : 'BUFFER LIVE'}</span>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[#64748B]">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]" />
            SUPPRESSED = duplicate of an active incident
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
            DISPATCHED = unique incident sent to team
          </span>
        </div>
        <span className="hidden lg:inline">CLICK ANY LOG TO INSPECT INCIDENT DETAILS</span>
      </div>
    </div>
  );
}
