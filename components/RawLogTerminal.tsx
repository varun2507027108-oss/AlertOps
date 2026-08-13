'use client';

import React, { useState, useRef, useEffect } from 'react';
import { RawLog } from '@/lib/types';
import { TerminalIcon, PauseIcon, PlayIcon, TrashIcon, MagnifyingGlassIcon, CpuIcon } from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';

interface RawLogTerminalProps {
  logs?: RawLog[];
  rawLogs?: RawLog[];
  onClear?: () => void;
  onClearBuffer?: () => void;
  theme?: 'dark' | 'light';
}

export function RawLogTerminal({ logs, rawLogs, onClear, onClearBuffer, theme = 'dark' }: RawLogTerminalProps) {
  const activeLogs = rawLogs || logs || [];
  const [paused, setPaused] = useState(false);
  const [filterText, setFilterText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [displayedLogs, setDisplayedLogs] = useState<RawLog[]>([]);

  const isLight = theme === 'light';

  // Lock buffer when paused
  useEffect(() => {
    if (!paused) {
      setDisplayedLogs(activeLogs);
    }
  }, [activeLogs, paused]);

  // Auto-scroll terminal on new stream entries
  useEffect(() => {
    if (!paused && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayedLogs, paused]);

  const togglePause = () => {
    cyberAudio.playClick();
    setPaused(!paused);
  };

  const handleClear = () => {
    cyberAudio.playClick();
    if (onClearBuffer) {
      onClearBuffer();
    } else if (onClear) {
      onClear();
    }
  };

  const filteredLogs = displayedLogs.filter((log) => {
    if (!filterText) return true;
    const query = filterText.toLowerCase();
    return (
      log.serviceName.toLowerCase().includes(query) ||
      log.message.toLowerCase().includes(query) ||
      log.errorCode.toString().includes(query)
    );
  });

  const cardStyle = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-xs'
    : 'bg-[#0f131d] border-[#1e2638] text-slate-100';

  const termBgStyle = isLight
    ? 'bg-slate-950 text-slate-100 border-slate-900'
    : 'bg-[#080a0f] text-slate-100 border-[#1e2638]';

  return (
    <div className={`border rounded-2xl p-4 space-y-3 font-sans transition-colors flex flex-col h-[560px] ${cardStyle}`}>
      {/* Terminal Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[#1e2638]">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg border ${
            isLight ? 'bg-slate-900 text-emerald-400 border-slate-900' : 'bg-[#161c2b] border-[#1e2638] text-emerald-400'
          }`}>
            <TerminalIcon size={16} weight="bold" />
          </div>
          <div>
            <div className="flex items-center gap-2 font-mono">
              <h2 className="text-xs font-bold uppercase tracking-wide">
                Live Ingest Stream
              </h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <p className="text-[11px] text-slate-400 font-sans">
              High-velocity un-filtered raw 500/400 microservice error stream
            </p>
          </div>
        </div>

        {/* Stream Actions */}
        <div className="flex items-center gap-2 font-mono">
          {/* Search Filter Input */}
          <div className="relative flex items-center">
            <MagnifyingGlassIcon size={14} weight="bold" className="absolute left-2.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className={`pl-8 pr-3 py-1 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-900 focus:ring-emerald-500'
                  : 'bg-[#0b0e16] border-[#1e2638] text-slate-200 focus:ring-emerald-500'
              }`}
            />
          </div>

          {/* Pause / Resume */}
          <button
            onClick={togglePause}
            className={`p-1.5 px-2.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 transition-colors tactile-btn ${
              paused
                ? 'bg-amber-950/60 border-amber-800 text-amber-300'
                : 'bg-[#161c2b] border-[#1e2638] text-slate-300 hover:text-white'
            }`}
            title={paused ? 'Resume Stream' : 'Pause Stream'}
          >
            {paused ? <PlayIcon size={14} weight="bold" /> : <PauseIcon size={14} weight="bold" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            onClick={handleClear}
            className="p-1.5 px-2 rounded-xl border border-[#1e2638] bg-[#161c2b] text-rose-400 hover:bg-rose-950/80 hover:text-rose-200 hover:border-rose-800 transition-colors flex items-center gap-1.5 text-xs font-mono"
            title="Clear Stream Buffer"
          >
            <TrashIcon size={14} weight="bold" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Terminal Output */}
      <div
        ref={scrollRef}
        className={`flex-1 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5 p-3.5 rounded-xl border select-text ${termBgStyle}`}
      >
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 p-6 space-y-2">
            <CpuIcon size={32} weight="bold" className="text-slate-700 mx-auto" />
            <p className="text-xs font-bold text-slate-400">Awaiting raw telemetry ingest stream...</p>
            <p className="text-[10px] max-w-xs text-slate-600 font-sans">
              Microservices will emit 500 error logs here in real time.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => {
            const timeStr = new Date(log.timestamp).toISOString().substring(11, 23);
            const is5xx = log.errorCode >= 500;
            const is4xx = log.errorCode >= 400 && log.errorCode < 500;

            return (
              <div
                key={log.id}
                className="flex items-start gap-2 py-0.5 px-1.5 rounded hover:bg-[#121520] transition-colors text-[11px] group"
              >
                {/* Timestamp */}
                <span className="text-slate-500 shrink-0 text-[10px] font-mono select-none">{timeStr}</span>

                {/* HTTP Code */}
                <span
                  className={`shrink-0 px-1.5 py-0.5 text-[9px] font-bold rounded border ${
                    is5xx
                      ? 'bg-rose-950/80 border-rose-800 text-rose-300'
                      : is4xx
                      ? 'bg-amber-950/80 border-amber-800 text-amber-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {log.errorCode}
                </span>

                {/* Service Name */}
                <span className="shrink-0 text-[10px] font-bold font-mono text-cyan-400">
                  [{log.serviceName}]
                </span>

                {/* Message */}
                <span className="break-all font-mono text-slate-300 group-hover:text-slate-100">
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Terminal Footer */}
      <div className="pt-2.5 border-t border-[#1e2638] flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block animate-pulse" />
          <span className="font-semibold text-cyan-400">TELEMETRY STREAM ACTIVE</span>
        </span>
        <span>MAX BUFFER CAPACITY: 100 RECORDS</span>
      </div>
    </div>
  );
}

