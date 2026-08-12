'use client';

import React from 'react';
import { cyberAudio } from '@/lib/audio';

export type NavTab = 'stream' | 'cooldown' | 'alerts' | 'sandbox' | 'analytics' | 'config';

interface SidebarNavigationProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  muted: boolean;
  onToggleMute: () => void;
  suppressionRate: number;
  totalIngested: number;
  recentAlertCount?: number;
}

export function SidebarNavigation({
  activeTab,
  onTabChange,
  muted,
  onToggleMute,
  suppressionRate,
  totalIngested,
  recentAlertCount = 0,
}: SidebarNavigationProps) {
  const handleNav = (tab: NavTab) => {
    cyberAudio.playClick();
    onTabChange(tab);
  };

  return (
    <>
      {/* Icon Rail (Far Left - 56px) - Solid Dark #050706 */}
      <nav 
        aria-label="Primary Navigation" 
        className="hidden md:flex flex-col items-center py-4 w-[56px] h-full fixed left-0 top-0 z-50 icon-rail-bg border-r border-white/5 space-y-4 select-none"
      >
        <button 
          onClick={() => handleNav('stream')}
          className="w-9 h-9 rounded bg-[#84CC16]/15 flex items-center justify-center text-[#84CC16] mb-3 tactile-btn hover:bg-[#84CC16]/25 focus-visible:outline-none"
          title="AlertOps Ingest Stream"
        >
          <span className="material-symbols-outlined text-[20px]">bolt</span>
        </button>

        <button 
          onClick={() => handleNav('stream')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            activeTab === 'stream' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Telemetry Ingest Stream"
        >
          <span className="material-symbols-outlined text-[20px]">stream</span>
        </button>

        <button 
          onClick={() => handleNav('alerts')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn relative ${
            activeTab === 'alerts' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Dispatched Alerts Feed"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          {recentAlertCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-[#E07A5F] rounded-full" />
          )}
        </button>

        <button 
          onClick={() => handleNav('cooldown')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            activeTab === 'cooldown' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Cooldown Matrix"
        >
          <span className="material-symbols-outlined text-[20px]">grid_view</span>
        </button>

        <button 
          onClick={() => handleNav('analytics')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            activeTab === 'analytics' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Metrics & Analytics"
        >
          <span className="material-symbols-outlined text-[20px]">bar_chart</span>
        </button>

        <button 
          onClick={() => handleNav('sandbox')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            activeTab === 'sandbox' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Similarity Tester (Levenshtein Sandbox)"
        >
          <span className="material-symbols-outlined text-[20px]">tune</span>
        </button>

        <button 
          onClick={() => handleNav('config')}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            activeTab === 'config' 
              ? 'bg-white/10 text-white border-l-2 border-[#84CC16]' 
              : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title="Engine Configuration"
        >
          <span className="material-symbols-outlined text-[20px]">settings</span>
        </button>

        <button
          onClick={() => {
            cyberAudio.playClick();
            onToggleMute();
          }}
          className={`w-9 h-9 rounded flex items-center justify-center tactile-btn ${
            muted ? 'text-red-400 bg-red-950/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'
          }`}
          title={muted ? 'Unmute Audio' : 'Mute Audio'}
        >
          <span className="material-symbols-outlined text-[20px]">{muted ? 'volume_off' : 'volume_up'}</span>
        </button>

        <div className="mt-auto pb-4 relative">
          <div className="w-8 h-8 rounded-full bg-zinc-800/80 border border-white/10 overflow-hidden flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px] text-zinc-300">person</span>
          </div>
          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#84CC16] rounded-full border-2 border-[#050706]" />
        </div>
      </nav>

      {/* Secondary Project Navigation Panel (220px) - Solid Dark #080b09 */}
      <nav 
        aria-label="Project Navigation" 
        className="hidden md:flex glass-dark fixed left-[56px] top-0 h-full w-[220px] z-40 flex-col border-r border-white/5 select-none font-sans"
      >
        {/* Header */}
        <div className="p-4 border-b border-white/5">
          <a 
            href="#" 
            onClick={(e) => { e.preventDefault(); handleNav('stream'); }} 
            className="flex items-center text-zinc-400 hover:text-white text-[11px] font-mono mb-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[14px] mr-1">arrow_back</span>
            All projects
          </a>
          <h2 className="font-bold text-[18px] text-white tracking-tight leading-tight">AlertOps</h2>
          <div className="text-[11px] text-zinc-400 mt-0.5">Enterprise Telemetry Engine</div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-6">
          {/* Section 1: CORE WORKSPACES */}
          <div>
            <div className="px-4 mb-2 text-[9px] uppercase tracking-widest text-zinc-400 font-mono font-semibold">
              CORE WORKSPACES
            </div>
            <div className="space-y-0.5 px-2">
              <button
                onClick={() => handleNav('stream')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 text-left text-[13px] ${
                  activeTab === 'stream'
                    ? 'bg-white/10 text-white font-medium border-l-2 border-[#84CC16]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">stream</span>
                  <span>Ingest Stream</span>
                </div>
              </button>

              <button
                onClick={() => handleNav('alerts')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 text-left text-[13px] ${
                  activeTab === 'alerts'
                    ? 'bg-white/10 text-white font-medium border-l-2 border-[#84CC16]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">notifications</span>
                  <span>Dispatched Alerts</span>
                </div>
                {recentAlertCount > 0 && (
                  <span className="bg-[#E07A5F]/20 text-[#E07A5F] px-1.5 py-0.2 rounded text-[10px] font-mono font-bold">
                    {recentAlertCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleNav('cooldown')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 text-left text-[13px] ${
                  activeTab === 'cooldown'
                    ? 'bg-white/10 text-white font-medium border-l-2 border-[#84CC16]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">grid_view</span>
                  <span>Cooldown Matrix</span>
                </div>
              </button>

              <button
                onClick={() => handleNav('analytics')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 text-left text-[13px] ${
                  activeTab === 'analytics'
                    ? 'bg-white/10 text-white font-medium border-l-2 border-[#84CC16]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">bar_chart</span>
                  <span>Metrics &amp; Analytics</span>
                </div>
              </button>

              <button
                onClick={() => handleNav('sandbox')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded transition-all duration-150 text-left text-[13px] ${
                  activeTab === 'sandbox'
                    ? 'bg-white/10 text-white font-medium border-l-2 border-[#84CC16]'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">tune</span>
                  <span>Similarity Tester</span>
                </div>
              </button>
            </div>
          </div>

          {/* Live Telemetry Health Indicator */}
          <div className="px-4 pt-4 border-t border-white/5">
            <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mb-2">ENGINE STATS</div>
            <div className="space-y-2 text-[11px] font-mono mb-4">
              <div className="flex items-center justify-between text-zinc-400">
                <span>Ingest Count:</span>
                <span className="text-white font-bold">{totalIngested}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span>Noise Attenuated:</span>
                <span className="text-[#84CC16] font-bold">{suppressionRate.toFixed(1)}%</span>
              </div>
            </div>

            {/* Noise Attenuation Progress Bar */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-[11px] font-mono">
                <span className="text-zinc-400">Noise Muted</span>
                <span className="text-[#E07A5F] font-bold">{suppressionRate.toFixed(1)}%</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#E07A5F] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(0, suppressionRate))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
