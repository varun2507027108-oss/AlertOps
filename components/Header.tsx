'use client';

import React from 'react';
import {
  PulseIcon,
  PlayIcon,
  PauseIcon,
  LightningIcon,
  GearIcon,
  PlusCircleIcon,
  ArrowClockwiseIcon,
  SquaresFourIcon,
  FunnelIcon,
  SunIcon,
  MoonIcon,
  GitDiffIcon,
  SlidersIcon,
  BellSlashIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from '@phosphor-icons/react';
import { FilterConfig, FilterStats } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

interface HeaderProps {
  connected: boolean;
  generatorActive: boolean;
  config: FilterConfig;
  stats?: FilterStats;
  activeTab: 'funnel' | 'cooldown' | 'analytics' | 'sandbox' | 'workbench';
  theme?: 'dark' | 'light';
  setActiveTab: (tab: 'funnel' | 'cooldown' | 'analytics' | 'sandbox' | 'workbench') => void;
  onToggleTheme?: () => void;
  onToggleGenerator: () => void;
  onTriggerBurst: () => void;
  onOpenInjector: () => void;
  onOpenSettings: () => void;
  onResetMetrics: () => void;
}

export function Header({
  connected,
  generatorActive,
  config,
  stats,
  activeTab,
  theme = 'dark',
  setActiveTab,
  onToggleTheme,
  onToggleGenerator,
  onTriggerBurst,
  onOpenInjector,
  onOpenSettings,
  onResetMetrics,
}: HeaderProps) {
  const [audioEnabled, setAudioEnabled] = React.useState<boolean>(false);

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    cyberAudio.setEnabled(next);
    if (next) {
      cyberAudio.playClick();
    }
  };

  const handleTabClick = (tab: 'funnel' | 'cooldown' | 'analytics' | 'sandbox' | 'workbench') => {
    cyberAudio.playBlip();
    setActiveTab(tab);
  };

  const handleBurst = () => {
    cyberAudio.playBurst();
    onTriggerBurst();
  };

  const handleToggleGenerator = () => {
    cyberAudio.playClick();
    onToggleGenerator();
  };

  const noisePercentage = stats?.noiseReductionPercentage ?? 0;
  const rawLogsRate = Math.round((stats?.currentLogRate ?? 0) * 60);
  const alertRate = Math.round((stats?.currentAlertRate ?? 0) * 60);
  const isLight = theme === 'light';

  const headerBg = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-xs'
    : 'bg-[#0f131d] border-[#1e2638] text-slate-100';

  const metricBoxStyle = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#161c2b] border-[#1e2638]';

  const btnStyle = isLight
    ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
    : 'bg-[#161c2b] border-[#1e2638] text-slate-300 hover:bg-[#1e2638] hover:text-white';

  return (
    <header className={`border-b sticky top-0 z-40 px-4 sm:px-6 py-3 transition-colors ${headerBg}`}>
      <div className="max-w-[1750px] mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
        {/* Brand & System Status */}
        <div className="flex items-center justify-between xl:justify-start gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg border flex items-center justify-center ${
              isLight
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-emerald-950/80 border-emerald-800 text-emerald-400'
            }`}>
              <FunnelIcon size={16} weight="bold" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-extrabold tracking-tight flex items-center gap-2">
                  <span className={isLight ? 'text-slate-900' : 'text-white'}>
                    AlertOps
                  </span>
                  <span className="text-[11px] font-mono font-medium text-slate-400">
                    v2.4
                  </span>
                </h1>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded border uppercase tracking-wide ${
                  isLight
                    ? 'bg-slate-100 border-slate-300 text-slate-700'
                    : 'bg-[#161c2b] border-[#1e2638] text-slate-300'
                }`}>
                  Noise Filter Engine
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-emerald-400 animate-status-pulse' : 'bg-rose-500'
                }`} />
                <span className={`font-mono text-[10px] font-semibold uppercase ${
                  connected ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {connected ? 'Socket Connected' : 'Disconnected'}
                </span>
                <span className="text-slate-600">â€¢</span>
                <span className="text-slate-400 font-mono text-[10px]">{config.generatorIntervalMs}ms Ingest Window</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Operational Metrics Ribbon */}
        <div className={`flex items-center justify-between sm:justify-start gap-4 px-4 py-2 rounded-xl border ${metricBoxStyle}`}>
          {/* Attenuation Ratio */}
          <div className="flex items-center gap-3">
            <div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                Noise Reduction
              </div>
              <div className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-1.5 tabular-nums">
                <span>{noisePercentage.toFixed(1)}%</span>
                <span className="text-[9px] font-mono font-semibold px-1.5 py-0.2 rounded border bg-emerald-950/80 border-emerald-800 text-emerald-300">
                  MUTED
                </span>
              </div>
            </div>
            <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(0, noisePercentage))}%` }}
              />
            </div>
          </div>

          <div className={`h-6 w-[1px] ${isLight ? 'bg-slate-200' : 'bg-[#1e2638]'}`} />

          {/* Telemetry Rates */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Ingest</span>
              <span className="font-bold text-slate-200 tabular-nums">{rawLogsRate.toLocaleString()}<span className="text-[10px] text-slate-400 font-normal">/m</span></span>
            </div>
            <span className="text-slate-500 font-semibold text-xs">â†’</span>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-medium">Dispatched</span>
              <span className="font-bold text-amber-400 tabular-nums">{alertRate.toLocaleString()}<span className="text-[10px] text-slate-400 font-normal">/m</span></span>
            </div>
          </div>
        </div>

        {/* View Tabs & Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* View Mode Tabs */}
          <div className={`flex items-center p-1 rounded-xl border text-xs font-sans ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#080a0f] border-[#1e2638]'
          }`}>
            <button
              onClick={() => handleTabClick('funnel')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all tactile-btn flex items-center gap-1.5 ${
                activeTab === 'funnel'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-white border border-[#1e2638]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <PulseIcon size={14} weight="bold" />
              <span>Operations</span>
            </button>

            <button
              onClick={() => handleTabClick('cooldown')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all tactile-btn flex items-center gap-1.5 relative ${
                activeTab === 'cooldown'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'bg-amber-950/60 text-amber-200 border border-amber-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BellSlashIcon size={14} weight="bold" />
              <span>Cooldown Matrix</span>
              {stats && stats.totalAlertsSuppressed > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-status-pulse" />
              )}
            </button>

            <button
              onClick={() => handleTabClick('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all tactile-btn flex items-center gap-1.5 ${
                activeTab === 'analytics'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-white border border-[#1e2638]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SquaresFourIcon size={14} weight="bold" />
              <span>Analytics</span>
            </button>

            <button
              onClick={() => handleTabClick('sandbox')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all tactile-btn flex items-center gap-1.5 ${
                activeTab === 'sandbox'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-white border border-[#1e2638]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitDiffIcon size={14} weight="bold" />
              <span>Sandbox</span>
            </button>

            <button
              onClick={() => handleTabClick('workbench')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all tactile-btn flex items-center gap-1.5 ${
                activeTab === 'workbench'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-white border border-[#1e2638]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SlidersIcon size={14} weight="bold" />
              <span>Config</span>
            </button>
          </div>

          {/* Triggers & Tools */}
          <div className="flex items-center gap-1.5 font-sans">
            {/* Pause/Resume Telemetry */}
            <button
              onClick={handleToggleGenerator}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border tactile-btn flex items-center gap-1.5 ${
                generatorActive
                  ? isLight
                    ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                    : 'bg-amber-950/40 text-amber-400 border-amber-800/80 hover:bg-amber-900/40'
                  : isLight
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/80 hover:bg-emerald-900/40'
              }`}
              title={generatorActive ? 'Pause Telemetry Ingest (Space)' : 'Resume Telemetry Ingest (Space)'}
            >
              {generatorActive ? <PauseIcon size={14} weight="bold" className="text-amber-400" /> : <PlayIcon size={14} weight="bold" className="text-emerald-400" />}
              <span>{generatorActive ? 'Pause' : 'Resume'}</span>
            </button>

            {/* Outage Burst */}
            <button
              onClick={handleBurst}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border tactile-btn flex items-center gap-1.5 ${
                isLight
                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                  : 'bg-rose-950/60 text-rose-300 border-rose-800 hover:bg-rose-900/60'
              }`}
              title="Simulate 50 identical error logs spiking at once (Alt+B)"
            >
              <LightningIcon size={14} weight="bold" className="text-rose-400 animate-status-pulse" />
              <span>Outage Burst (50)</span>
            </button>

            {/* Inject Payload */}
            <button
              onClick={onOpenInjector}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border tactile-btn flex items-center gap-1.5 ${btnStyle}`}
              title="Inject custom log payload (Alt+I)"
            >
              <PlusCircleIcon size={14} weight="bold" className="text-emerald-400" />
              <span className="hidden sm:inline">Inject</span>
            </button>

            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className={`p-2 rounded-xl border tactile-btn ${btnStyle} ${
                audioEnabled ? 'border-emerald-500/60 text-emerald-400' : 'text-slate-400'
              }`}
              title={audioEnabled ? 'Mute Audio Feedback' : 'Enable Audio Feedback'}
            >
              {audioEnabled ? <SpeakerHighIcon size={16} weight="bold" className="text-emerald-400" /> : <SpeakerSlashIcon size={16} weight="bold" className="text-slate-500" />}
            </button>

            {/* Theme Toggle */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                className={`p-2 rounded-xl border tactile-btn ${btnStyle}`}
                title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {isLight ? <SunIcon size={16} weight="bold" className="text-amber-500" /> : <MoonIcon size={16} weight="bold" className="text-slate-300" />}
              </button>
            )}

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              className={`p-2 rounded-xl border tactile-btn ${btnStyle}`}
              title="Filter Engine Configuration (Alt+S)"
            >
              <GearIcon size={16} weight="bold" className="text-slate-300" />
            </button>

            {/* Reset */}
            <button
              onClick={onResetMetrics}
              className={`p-2 rounded-xl border tactile-btn ${btnStyle}`}
              title="Reset Telemetry Metrics"
            >
              <ArrowClockwiseIcon size={16} weight="bold" className="text-slate-400 hover:text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

