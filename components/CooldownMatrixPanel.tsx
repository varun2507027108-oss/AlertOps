'use client';

import React, { useState, useEffect } from 'react';
import {
  BellSlashIcon,
  ClockIcon,
  StackIcon,
  FlameIcon,
  GitCommitIcon,
  CheckCircleIcon,
  HardDrivesIcon,
  LightningIcon,
  CaretRightIcon,
  CaretDownIcon,
  ShieldCheckIcon,
  SlidersIcon,
} from '@phosphor-icons/react';
import { CriticalAlert, FilterConfig, FilterStats } from '@/lib/types';

interface CooldownMatrixPanelProps {
  alerts: CriticalAlert[];
  stats: FilterStats;
  config: FilterConfig;
  theme?: 'dark' | 'light';
  onTriggerBurst: () => void;
  onOpenSettings: () => void;
  onInjectDuplicate: (alert: CriticalAlert) => void;
}

export function CooldownMatrixPanel({
  alerts,
  stats,
  config,
  theme = 'dark',
  onTriggerBurst,
  onOpenSettings,
  onInjectDuplicate,
}: CooldownMatrixPanelProps) {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const [now, setNow] = useState<number>(Date.now());

  const isLight = theme === 'light';

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const suppressionWindowSec = Math.round(config.suppressionWindowMs / 1000);

  // Group alerts into microservice threads
  const serviceGroupsMap = new Map<string, { serviceName: string; alerts: CriticalAlert[]; totalMuted: number }>();

  alerts.forEach((alert) => {
    const existing = serviceGroupsMap.get(alert.serviceName) || {
      serviceName: alert.serviceName,
      alerts: [],
      totalMuted: 0,
    };
    existing.alerts.push(alert);
    existing.totalMuted += alert.duplicateCount;
    serviceGroupsMap.set(alert.serviceName, existing);
  });

  const serviceThreads = Array.from(serviceGroupsMap.values());

  // Known services pool to display matrix grid
  const knownServices = [
    { name: 'db-cluster-primary', defaultCode: 503, category: 'Database Infrastructure' },
    { name: 'auth-service', defaultCode: 500, category: 'Security & IAM' },
    { name: 'payment-api', defaultCode: 502, category: 'Transaction Ingress' },
    { name: 'redis-cache-fleet', defaultCode: 504, category: 'State Caching' },
    { name: 'notification-worker', defaultCode: 500, category: 'Async Message Queue' },
    { name: 'user-ingress', defaultCode: 429, category: 'Edge Gateway' },
  ];

  const cardStyle = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-xs'
    : 'bg-[#0f131d] border-[#1e2638] text-slate-100';

  const subCardStyle = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#161c2b] border-[#1e2638]';

  return (
    <div className={`border rounded-2xl p-5 space-y-6 font-sans transition-colors ${cardStyle}`}>
      {/* Matrix Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1e2638]">
        <div className="flex items-start gap-3">
          <div className={`p-2.5 rounded-xl border font-mono font-bold text-xs shrink-0 ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-amber-700'
              : 'bg-amber-950/60 border-amber-800 text-amber-300'
          }`}>
            <BellSlashIcon size={16} weight="bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight uppercase flex items-center gap-2">
                <span>Automated Cooldown Matrix</span>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded border bg-amber-950/60 border-amber-800 text-amber-300">
                  Threaded Suppression Window
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed font-sans">
              When an error spikes rapidly, AlertOps groups thousands of duplicate traces into a single incident thread during the active suppression window instead of firing 500 individual notifications.
            </p>
          </div>
        </div>

        {/* Matrix Actions */}
        <div className="flex items-center flex-wrap gap-2.5 shrink-0 font-sans">
          <button
            onClick={onTriggerBurst}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-800 bg-rose-950/60 text-rose-300 hover:bg-rose-900/60 transition-all tactile-btn flex items-center gap-2"
            title="Simulate 50 identical error logs spiking at once"
          >
            <LightningIcon size={16} weight="bold" className="text-rose-400 animate-status-pulse" />
            <span>Simulate 50x Rapid Error Spike</span>
          </button>

          <button
            onClick={onOpenSettings}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all tactile-btn flex items-center gap-2 ${
              isLight
                ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                : 'bg-[#161c2b] border-[#1e2638] text-slate-300 hover:bg-[#1e2638]'
            }`}
          >
            <SlidersIcon size={16} weight="bold" className="text-amber-400" />
            <span className="font-mono tabular-nums">Window: {suppressionWindowSec}s</span>
          </button>
        </div>
      </div>

      {/* Visual Cooldown Status Cards (Per Service Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {knownServices.map((svc) => {
          const thread = serviceThreads.find((t) => t.serviceName === svc.name);
          const latestAlert = thread?.alerts[0];
          const hasActiveAlert = !!latestAlert;
          const timeAgoSec = latestAlert ? Math.max(0, Math.floor((now - latestAlert.timestamp) / 1000)) : 999;
          const isWithinCooldown = timeAgoSec < suppressionWindowSec;
          const remainingSec = Math.max(0, suppressionWindowSec - timeAgoSec);
          const progressPercent = Math.min(100, Math.max(0, ((suppressionWindowSec - remainingSec) / suppressionWindowSec) * 100));

          const isSelected = selectedService === svc.name;

          return (
            <div
              key={svc.name}
              onClick={() => setSelectedService(isSelected ? null : svc.name)}
              className={`p-4 rounded-xl border transition-all tactile-btn cursor-pointer relative overflow-hidden ${
                isWithinCooldown
                  ? isLight
                    ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                    : 'bg-amber-950/30 border-amber-800 text-amber-100'
                  : isSelected
                  ? isLight
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-[#161c2b] border-emerald-500/80'
                  : subCardStyle
              }`}
            >
              {/* Service Matrix Title */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded-lg border ${
                    isWithinCooldown
                      ? 'bg-amber-900/60 border-amber-700 text-amber-300'
                      : 'bg-[#0b0e16] border-[#1e2638] text-emerald-400'
                  }`}>
                    <HardDrivesIcon size={14} weight="bold" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold font-mono text-slate-200 tracking-tight">
                      {svc.name}
                    </h3>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      {svc.category}
                    </span>
                  </div>
                </div>

                {/* Cooldown Status Badge */}
                {isWithinCooldown ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-950 border border-amber-700 text-amber-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-status-pulse" />
                    Cooldown Active
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-950/60 border border-emerald-800 text-emerald-400 flex items-center gap-1">
                    <CheckCircleIcon size={12} weight="bold" className="text-emerald-400" />
                    Idle
                  </span>
                )}
              </div>

              {/* Payload Summary & Countdown */}
              {isWithinCooldown && latestAlert ? (
                <div className="space-y-2.5 mt-3 pt-2.5 border-t border-amber-800/40 font-mono text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-amber-300 font-semibold flex items-center gap-1">
                      <FlameIcon size={14} weight="bold" className="text-amber-400" />
                      ERR_{latestAlert.errorCode} Spike Thread
                    </span>
                    <span className="px-2 py-0.5 rounded bg-amber-900/60 text-amber-200 text-[10px] font-bold tabular-nums">
                      Ã—{thread?.totalMuted ?? 0} Muted
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 truncate font-sans">
                    {latestAlert.message}
                  </p>

                  {/* Cooldown Clock Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 text-slate-400 font-sans">
                        <ClockIcon size={12} weight="bold" className="text-amber-400" /> Cooldown Window:
                      </span>
                      <span className="font-bold text-amber-300 tabular-nums">{remainingSec}s remaining</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-amber-950 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-1000"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 pt-2.5 border-t border-[#1e2638] text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>No active incident window</span>
                  <span className="text-[10px] text-slate-500 font-sans">Ready for ingest</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Incident Thread Details & Levenshtein Diff Visualizer */}
      <div className={`p-4 rounded-xl border space-y-4 ${subCardStyle}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#1e2638]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-950 border border-blue-800 text-blue-400">
              <StackIcon size={16} weight="bold" />
            </div>
            <div>
              <h3 className="text-xs font-bold font-mono uppercase tracking-wide text-slate-200">
                Incident Thread Matrix &amp; Trace Grouping
              </h3>
              <p className="text-[11px] text-slate-400 font-sans">
                Review how repetitive traces are bound to a single parent notification with string similarity diffing
              </p>
            </div>
          </div>

          <span className="text-xs font-mono text-slate-400">
            {serviceThreads.length} Active Thread(s) Registered
          </span>
        </div>

        {serviceThreads.length === 0 ? (
          <div className="py-10 text-center text-slate-500 space-y-2 font-sans">
            <ShieldCheckIcon size={32} weight="bold" className="text-slate-600 mx-auto" />
            <p className="text-xs font-bold text-slate-400">No Active Incident Threads</p>
            <p className="text-xs max-w-sm mx-auto text-slate-500 leading-relaxed">
              Click &quot;Simulate 50x Rapid Error Spike&quot; above to trigger an outage burst and see how the Cooldown Matrix groups notifications in real-time.
            </p>
          </div>
        ) : (
          <div className="space-y-3 font-mono">
            {serviceThreads.map((thread) => {
              const primaryAlert = thread.alerts[0];
              const isExpanded = expandedAlertId === primaryAlert.id;

              return (
                <div
                  key={thread.serviceName}
                  className="rounded-xl border border-[#1e2638] bg-[#0b0e16] overflow-hidden"
                >
                  {/* Thread Header */}
                  <div
                    onClick={() => setExpandedAlertId(isExpanded ? null : primaryAlert.id)}
                    className="p-3.5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#161c2b] transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-950/80 border border-rose-800 text-rose-300 shrink-0">
                        ERR_{primaryAlert.errorCode}
                      </span>

                      <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-blue-950/80 border border-blue-800 text-blue-400 shrink-0">
                        {primaryAlert.serviceName}
                      </span>

                      <span className="text-xs text-slate-200 truncate font-sans font-medium">
                        {primaryAlert.message}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs shrink-0 font-sans">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono">
                        {thread.totalMuted + thread.alerts.length} Logs âž” 1 Dispatched Thread
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onInjectDuplicate(primaryAlert);
                        }}
                        className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-blue-950 border border-blue-800 text-blue-300 hover:bg-blue-900 transition-colors flex items-center gap-1"
                        title="Inject another duplicate to test suppression"
                      >
                        + Test Duplicate
                      </button>

                      {isExpanded ? <CaretDownIcon size={16} weight="bold" className="text-slate-400" /> : <CaretRightIcon size={16} weight="bold" className="text-slate-400" />}
                    </div>
                  </div>

                  {/* Thread Details Drawer */}
                  {isExpanded && (
                    <div className="p-4 border-t border-[#1e2638] bg-[#0f131d] space-y-3 text-xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-[#1e2638]">
                        <span className="font-bold uppercase text-slate-300 flex items-center gap-1.5">
                          <GitCommitIcon size={14} weight="bold" className="text-amber-400" />
                          Nested Incident Payload Traces ({thread.alerts.length})
                        </span>
                        <span className="text-emerald-400 font-semibold font-mono">
                          Levenshtein Filter Active (&lt; {config.levenshteinThreshold} edit distance)
                        </span>
                      </div>

                      <div className="space-y-2">
                        {thread.alerts.map((altAlert, idx) => (
                          <div
                            key={altAlert.id}
                            className="p-3 rounded-lg border border-[#1e2638] bg-[#0b0e16] flex flex-col md:flex-row md:items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="space-y-1 flex-1 min-w-0">
                              <div className="flex items-center gap-2 text-[10px]">
                                <span className="text-slate-500">
                                  [{new Date(altAlert.timestamp).toLocaleTimeString()}]
                                </span>
                                <span className="text-amber-400 font-semibold">
                                  Trace #{idx + 1}
                                </span>
                                <span className="text-slate-400 font-sans">
                                  {altAlert.reason}
                                </span>
                              </div>
                              <p className="text-slate-200 font-mono text-[11px] truncate">
                                {altAlert.message}
                              </p>
                            </div>

                            <div className="flex items-center gap-3 shrink-0 text-[10px]">
                              <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono">
                                Ã—{altAlert.duplicateCount + 1} Duplicates Muted
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

