'use client';

import React, { useState, useEffect } from 'react';
import { CriticalAlert } from '@/lib/types';
import {
  GridFourIcon,
  CheckCircleIcon,
  CaretDownIcon,
  CaretRightIcon,
  FunnelIcon,
  ArrowSquareOutIcon,
  PulseIcon,
} from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

interface CooldownMatrixGridProps {
  alerts: CriticalAlert[];
  suppressionWindowMs: number;
  onSelectAlert: (alert: CriticalAlert) => void;
}

type FilterCategory = 'ALL' | 'CRITICAL' | 'RATE_LIMIT' | 'SUPPRESSED';

export function CooldownMatrixGrid({
  alerts,
  suppressionWindowMs,
  onSelectAlert,
}: CooldownMatrixGridProps) {
  const [now, setNow] = useState<number>(() => Date.now());
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('ALL');
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);

  const windowSec = Math.round(suppressionWindowMs / 1000);

  // Update clock every second for precise tabular countdowns
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Compute total muted traces across active alerts
  const totalMutedTraces = alerts.reduce((acc, a) => acc + a.duplicateCount, 0);

  // Filter alerts based on selected category
  const filteredAlerts = alerts.filter((alert) => {
    if (activeFilter === 'CRITICAL') return alert.errorCode >= 500;
    if (activeFilter === 'RATE_LIMIT') return alert.errorCode === 429;
    if (activeFilter === 'SUPPRESSED') return alert.duplicateCount > 0;
    return true;
  });

  const countCritical = alerts.filter((a) => a.errorCode >= 500).length;
  const countRateLimit = alerts.filter((a) => a.errorCode === 429).length;
  const countSuppressed = alerts.filter((a) => a.duplicateCount > 0).length;

  return (
    <div className="h-full flex flex-col glass-panel rounded-2xl p-6 border border-[#232324] shadow-sm relative space-y-5">
      {/* Matrix Console Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#232324] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-900 text-amber-400 flex items-center justify-center shrink-0">
            <GridFourIcon size={16} weight="bold" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-zinc-100 tracking-tight font-sans">
                Active Microservice Cooldown Matrix
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950/60 border border-amber-900 text-amber-300 font-mono font-semibold">
                {windowSec}s SLIDING WINDOW
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5 font-sans">
              Attenuating high-frequency incident storms per microservice pattern signature
            </p>
          </div>
        </div>

        {/* Console Summary Telemetry */}
        <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 bg-[#141414] px-3 py-2 rounded-xl border border-[#232324] self-start lg:self-auto">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 text-amber-500 animate-status-pulse" />
            <span>Active Cooldowns: <strong className="text-zinc-100">{alerts.length}</strong></span>
          </div>
          <span className="text-zinc-700">|</span>
          <div className="flex items-center gap-1.5 text-zinc-300">
            <PulseIcon size={14} weight="bold" className="text-emerald-400" />
            <span>Suppressed Traces: <strong className="text-emerald-400">×{totalMutedTraces}</strong></span>
          </div>
        </div>
      </div>

      {/* Triage Filter Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-zinc-500 mr-1 flex items-center gap-1">
            <FunnelIcon size={12} weight="bold" className="text-zinc-400" /> Filter:
          </span>
          
          <button
            onClick={() => setActiveFilter('ALL')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              activeFilter === 'ALL'
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                : 'bg-[#171717] text-zinc-400 border border-[#232324] hover:text-zinc-200'
            }`}
          >
            ALL ({alerts.length})
          </button>

          <button
            onClick={() => setActiveFilter('CRITICAL')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
              activeFilter === 'CRITICAL'
                ? 'bg-rose-950/80 text-rose-300 border border-rose-800'
                : 'bg-[#171717] text-zinc-400 border border-[#232324] hover:text-rose-400'
            }`}
          >
            <span className="text-[10px] leading-none">▲</span>
            CRITICAL 500+ ({countCritical})
          </button>

          <button
            onClick={() => setActiveFilter('RATE_LIMIT')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
              activeFilter === 'RATE_LIMIT'
                ? 'bg-amber-950/80 text-amber-300 border border-amber-800'
                : 'bg-[#171717] text-zinc-400 border border-[#232324] hover:text-amber-400'
            }`}
          >
            <span className="text-[10px] leading-none">⚠</span>
            RATE LIMIT 429 ({countRateLimit})
          </button>

          <button
            onClick={() => setActiveFilter('SUPPRESSED')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
              activeFilter === 'SUPPRESSED'
                ? 'bg-white/10 text-zinc-100 border border-zinc-600'
                : 'bg-[#171717] text-zinc-400 border border-[#232324] hover:text-zinc-200'
            }`}
          >
            SUPPRESSED ({countSuppressed})
          </button>
        </div>

        <span className="text-[11px] font-mono text-zinc-500">
          Showing {filteredAlerts.length} of {alerts.length} pattern streams
        </span>
      </div>

      {/* Incident Matrix Table */}
      {alerts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 py-16">
          <CheckCircleIcon size={48} weight="bold" className="text-emerald-500 mb-3" />
          <h3 className="text-sm font-bold text-zinc-200 font-sans">All Microservice Channels Nominal</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm text-center font-sans">
            No active incident bursts currently being attenuated in the sliding {windowSec}s window.
          </p>
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="py-12 text-center text-zinc-500 font-mono text-xs">
          No active cooldown patterns match filter &quot;{activeFilter}&quot;.
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto rounded-xl border border-[#232324] bg-[#121212]">
          <div className="w-full text-left border-collapse">
            {/* Table Header */}
            <div className="grid grid-cols-[1.2fr_0.9fr_2fr_1fr_0.8fr_1fr_0.6fr] items-center px-4 py-2.5 bg-[#171717] border-b border-[#232324] text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
              <div>SERVICE</div>
              <div>ERROR CODE</div>
              <div>INCIDENT PATTERN</div>
              <div className="flex items-center gap-1">
                MATCH SCORE
                <InfoIconTooltip label="Similarity between this incident and its previously seen sibling, measured by Levenshtein edit distance. Higher = more likely a repeat." />
              </div>
              <div>SUPPRESSED</div>
              <div>COOLDOWN</div>
              <div className="text-right">ACTIONS</div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-[#1c1c1e]">
              {filteredAlerts.map((alert) => {
                const elapsedMs = now - alert.timestamp;
                const remainingMs = Math.max(0, suppressionWindowMs - elapsedMs);
                const remainingSec = Math.ceil(remainingMs / 1000);
                const progressPct = Math.min(100, Math.max(0, (remainingMs / suppressionWindowMs) * 100));
                const isExpanded = expandedAlertId === alert.id;

                const isCritical = alert.errorCode >= 500;
                const isRateLimit = alert.errorCode === 429;

                return (
                  <React.Fragment key={alert.id}>
                    <div
                      onClick={() => {
                        cyberAudio.playClick();
                        setExpandedAlertId(isExpanded ? null : alert.id);
                      }}
                      className={`grid grid-cols-[1.2fr_0.9fr_2fr_1fr_0.8fr_1fr_0.6fr] items-center px-4 py-3 text-xs font-mono cursor-pointer transition-colors relative group ${
                        isExpanded ? 'bg-[#18181b]' : 'hover:bg-[#161618] bg-[#121212]'
                      }`}
                    >
                      {/* Service Name */}
                      <div className="flex items-center gap-2 pr-2 min-w-0">
                        <span className="font-semibold text-zinc-200 truncate">
                          {alert.serviceName}
                        </span>
                      </div>

                      {/* Error Code & Status Dot */}
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isCritical ? 'bg-rose-500 text-rose-500 animate-status-pulse' : isRateLimit ? 'bg-amber-500 text-amber-500' : 'bg-emerald-500'
                          }`}
                        />
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isCritical
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-900/50'
                              : isRateLimit
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-900/50'
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-900/50'
                          }`}
                        >
                          ERR_{alert.errorCode}
                        </span>
                      </div>

                      {/* Incident Message */}
                      <div className="pr-4 min-w-0">
                        <p className="text-zinc-300 font-sans text-xs truncate">
                          {alert.message}
                        </p>
                      </div>

                      {/* Match Score Metric */}
                      {(() => {
                        const score = alert.similarityScore;
                        const msgLen = Math.max(1, alert.message.length);
                        const matchPct = score <= 1.0
                          ? score * 100
                          : Math.max(0, Math.min(100, (1 - score / msgLen) * 100));
                        
                        return (
                          <div className="text-zinc-400 text-xs">
                            <span className="text-zinc-200 font-semibold">
                              {matchPct.toFixed(1)}%
                            </span>{' '}
                            <span className="text-[10px] text-zinc-500">match</span>
                          </div>
                        );
                      })()}

                      {/* Suppressed Occurrence Count */}
                      <div className="flex items-center gap-1">
                        <span className="text-[#64748B] font-bold">
                          ×{alert.duplicateCount}
                        </span>
                        <span className="text-[10px] text-zinc-500">suppressed</span>
                      </div>

                      {/* Understated Cooldown Countdown */}
                      <div className="space-y-1 pr-3">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-zinc-200 font-bold tabular-nums">
                            {remainingSec}s
                          </span>
                          <span className="text-[10px] text-zinc-500">left</span>
                        </div>
                        <div className="w-full h-1 bg-[#232324] rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isCritical ? 'bg-rose-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Expand / Inspect Action */}
                      <div className="flex items-center justify-end gap-1 text-zinc-400">
                        {isExpanded ? (
                          <CaretDownIcon size={16} weight="bold" className="text-amber-400" />
                        ) : (
                          <CaretRightIcon size={16} weight="bold" className="text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                        )}
                      </div>
                    </div>

                    {/* Inline Row Expansion Details Drawer */}
                    {isExpanded && (
                      <div className="bg-[#0e0e10] px-5 py-4 border-y border-[#232324] space-y-3 font-mono text-xs">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2.5 border-b border-[#1c1c1e]">
                          <div className="flex items-center gap-2">
                            <span className="text-amber-400 font-bold uppercase tracking-wider text-[11px]">
                              Pattern Signature Breakdown
                            </span>
                            <span className="text-zinc-600">•</span>
                            <span className="text-zinc-400 text-[11px]">
                              ID: {alert.id}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-zinc-400 text-[11px]">
                              First Seen: <strong className="text-zinc-200">{new Date(alert.timestamp).toLocaleTimeString()}</strong>
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                cyberAudio.playClick();
                                onSelectAlert(alert);
                              }}
                              className="px-3 py-1 rounded bg-amber-500 text-zinc-950 font-bold hover:bg-amber-400 transition-colors flex items-center gap-1.5 text-xs tactile-btn"
                            >
                              <span>INSPECT TRACE</span>
                              <ArrowSquareOutIcon size={14} weight="bold" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
                          {/* Col 1: Pattern Rationale */}
                          <div className="space-y-1 bg-[#151518] p-2.5 rounded border border-[#232324]">
                            <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                              Suppression Rationale
                            </span>
                            <p className="text-zinc-300 font-sans leading-relaxed">
                              {alert.reason || `Sliding ${windowSec}s cooldown active for [${alert.serviceName} + ERR_${alert.errorCode}].`}
                            </p>
                          </div>

                          {/* Col 2: Match Engine Metrics */}
                          <div className="space-y-1 bg-[#151518] p-2.5 rounded border border-[#232324]">
                            <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                              Levenshtein Similarity
                            </span>
                            <div className="flex items-center justify-between text-zinc-200 pt-0.5">
                              <span className="flex items-center gap-1">
                                Match Score:
                                <InfoIconTooltip label="Similarity to the previously seen incident, calculated with Levenshtein edit distance. Higher = closer match = more likely a duplicate." />
                              </span>
                              <strong className="text-amber-400">
                                {(() => {
                                  const score = alert.similarityScore;
                                  const msgLen = Math.max(1, alert.message.length);
                                  const matchPct = score <= 1.0
                                    ? score * 100
                                    : Math.max(0, Math.min(100, (1 - score / msgLen) * 100));
                                  return `${matchPct.toFixed(1)}% match`;
                                })()}
                              </strong>
                            </div>
                            <div className="flex items-center justify-between text-zinc-400 text-[10px]">
                              <span>Algorithmic Model:</span>
                              <span>Fuzzy Token Edit Distance</span>
                            </div>
                          </div>

                          {/* Col 3: Attenuation Volume */}
                          <div className="space-y-1 bg-[#151518] p-2.5 rounded border border-[#232324]">
                            <span className="text-zinc-500 block text-[10px] uppercase font-bold">
                              Attenuated Telemetry Volume
                            </span>
                            <div className="flex items-center justify-between text-zinc-200 pt-0.5">
                              <span>Duplicate Logs Suppressed:</span>
                              <strong className="text-emerald-400">×{alert.duplicateCount}</strong>
                            </div>
                            <div className="flex items-center justify-between text-zinc-400 text-[10px]">
                              <span>Dispatched Parent Thread:</span>
                              <span>1 Notification</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
