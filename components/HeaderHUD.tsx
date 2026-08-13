'use client';

import React from 'react';
import {
  CalendarBlankIcon,
  WarningCircleIcon,
  PlayIcon,
  PauseIcon,
  PlusIcon,
  GearIcon,
  ArrowClockwiseIcon,
} from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';
import { FilterStats } from '@/lib/types';

interface HeaderHUDProps {
  isConnected: boolean;
  stats: FilterStats;
  isPaused: boolean;
  onTogglePause: () => void;
  onInjectBurst: () => void;
  onResetStats: () => void;
  activeTabLabel: string;
  onOpenConfig: () => void;
  onOpenInjectModal?: () => void;
}

export function HeaderHUD({
  isConnected,
  stats,
  isPaused,
  onTogglePause,
  onInjectBurst,
  onResetStats,
  activeTabLabel,
  onOpenConfig,
  onOpenInjectModal,
}: HeaderHUDProps) {
  return (
    <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 shrink-0 z-30 relative glass-panel p-4 rounded-lg select-none mb-6">
      <div className="flex items-center gap-4 flex-wrap">
        <h1 className="text-[20px] font-bold text-[#F1F5F9] tracking-tight flex items-center gap-2.5">
          <span>Alert Ops</span>
          <span className="text-[11px] font-mono font-normal text-[#94A3B8] bg-white/5 border border-white/10 px-2 py-0.5 rounded">
            {activeTabLabel}
          </span>
        </h1>

        <div aria-live="polite" className="flex items-center gap-2 px-2.5 py-1 rounded copper-badge">
          <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400 text-amber-400' : 'bg-[#E07A5F] text-[#E07A5F] animate-status-pulse'}`} />
          <span className="text-[11px] uppercase tracking-wider font-bold font-mono">
            {isPaused ? 'STREAM PAUSED' : 'Live Telemetry'}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded border border-white/10 text-[#94A3B8] bg-black/20 text-[12px] font-mono">
          <CalendarBlankIcon size={16} weight="bold" className="text-[#94A3B8]" />
          <span>Window: 60s Suppression | Levenshtein: 10</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Inject Outage Burst */}
        <button
          onClick={() => {
            cyberAudio.playAlert();
            onInjectBurst();
          }}
          className="px-3 py-1.5 rounded text-[#FCA5A5] hover:bg-[#EF4444]/20 hover:text-white transition-all text-[12px] font-mono font-semibold flex items-center gap-1.5 border border-[#EF4444]/50 bg-[#EF4444]/10 relative tactile-btn shadow-[0_0_10px_rgba(239,68,68,0.15)]"
          title="Inject 50 simulated outage error logs to test the filter engine"
        >
          <WarningCircleIcon size={16} weight="bold" className="text-[#F87171]" />
          <span>Inject Outage Burst</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EF4444]/25 text-[#FCA5A5] font-bold">
            50 logs
          </span>
        </button>

        {/* Pause/Resume Stream */}
        <button
          onClick={() => {
            cyberAudio.playClick();
            onTogglePause();
          }}
          className={`px-3 py-1.5 rounded transition-all text-[12px] font-mono font-medium flex items-center gap-1.5 border tactile-btn ${
            isPaused
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-black/40 text-[#F1F5F9] border-white/10 hover:bg-white/5'
          }`}
          title={isPaused ? 'Resume live telemetry stream' : 'Pause live telemetry stream'}
        >
          {isPaused ? <PlayIcon size={16} weight="bold" /> : <PauseIcon size={16} weight="bold" />}
          <span>{isPaused ? 'Resume Stream' : 'Pause Stream'}</span>
        </button>

        {/* Inject Custom Log */}
        {onOpenInjectModal && (
          <button
            onClick={() => {
              cyberAudio.playClick();
              onOpenInjectModal();
            }}
            className="px-3 py-1.5 rounded bg-[#E07A5F] text-[#080A09] font-bold hover:bg-[#E07A5F]/90 transition-all text-[12px] font-mono flex items-center gap-1.5 shadow-[0_0_12px_rgba(224,122,95,0.3)] tactile-btn"
          >
            <PlusIcon size={16} weight="bold" />
            <span>Inject Log</span>
          </button>
        )}

        <div className="h-6 w-px bg-white/10 mx-1 hidden sm:block" />

        {/* Settings / Config Button */}
        <button
          onClick={() => {
            cyberAudio.playClick();
            onOpenConfig();
          }}
          className="p-1.5 text-[#94A3B8] hover:text-[#F1F5F9] transition-colors rounded hover:bg-white/5"
          title="Engine Configuration"
        >
          <GearIcon size={20} weight="bold" />
        </button>

        {/* Reset Counters Button */}
        <button
          onClick={() => {
            cyberAudio.playClick();
            onResetStats();
          }}
          className="p-1.5 text-[#94A3B8] hover:text-[#E07A5F] transition-colors rounded hover:bg-white/5"
          title="Reset Telemetry Statistics"
        >
          <ArrowClockwiseIcon size={20} weight="bold" />
        </button>
      </div>
    </header>
  );
}
