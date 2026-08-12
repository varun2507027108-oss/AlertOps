'use client';

import React from 'react';
import { CriticalAlert } from '@/lib/types';
import { Grid, Clock, CheckCircle2, ChevronRight, Filter } from 'lucide-react';
import { cyberAudio } from '@/lib/audio';

interface CooldownMatrixGridProps {
  alerts: CriticalAlert[];
  suppressionWindowMs: number;
  onSelectAlert: (alert: CriticalAlert) => void;
}

export function CooldownMatrixGrid({
  alerts,
  suppressionWindowMs,
  onSelectAlert,
}: CooldownMatrixGridProps) {
  const windowSec = Math.round(suppressionWindowMs / 1000);

  return (
    <div className="h-full flex flex-col glass-panel rounded-2xl p-6 overflow-y-auto border border-[#232324] shadow-sm relative space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232324] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-900 text-amber-400 flex items-center justify-center">
            <Grid className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-zinc-100 tracking-tight">Active Microservice Cooldown Matrix</h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950/60 border border-amber-900 text-amber-300 font-mono font-semibold">
                {windowSec}s SLIDING WINDOW
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Attenuating repetitive error storms per [Microservice + Error Code] pattern
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-zinc-400 bg-[#171717] p-2.5 rounded-xl border border-[#232324]">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-600" />
            <span>Active Cooldowns: <strong className="text-zinc-100">{alerts.length}</strong></span>
          </div>
        </div>
      </div>

      {/* Grid of Microservice Cooldown Cards */}
      {alerts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 py-16">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-3" />
          <h3 className="text-sm font-bold text-zinc-200">All Microservice Channels Nominal</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-sm text-center">
            No active incident bursts currently being attenuated in the sliding {windowSec}s window.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert) => {
            const elapsedMs = Date.now() - alert.timestamp;
            const remainingMs = Math.max(0, suppressionWindowMs - elapsedMs);
            const remainingSec = Math.ceil(remainingMs / 1000);
            const progressPct = Math.min(100, Math.max(0, (remainingMs / suppressionWindowMs) * 100));

            return (
              <div
                key={alert.id}
                onClick={() => {
                  cyberAudio.playClick();
                  onSelectAlert(alert);
                }}
                className="glass-card rounded-xl p-4 border border-[#232324] hover:border-[#2f2f2f] transition-all cursor-pointer group relative overflow-hidden select-none bg-[#171717]"
              >
                <div className="relative z-10 space-y-3">
                  {/* Top Bar: Service & Code */}
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded bg-[#212121] text-zinc-300 border border-[#2f2f2f] text-xs font-semibold font-mono">
                      [{alert.serviceName}]
                    </span>
                    <span className="px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-900/80 text-xs font-semibold font-mono">
                      ERR_{alert.errorCode}
                    </span>
                  </div>

                  {/* Incident Message */}
                  <p className="text-xs text-zinc-200 font-mono font-medium line-clamp-2 min-h-[36px]">
                    {alert.message}
                  </p>

                  {/* Suppression Counters & Timer */}
                  <div className="pt-2 border-t border-[#232324] flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-1.5 text-amber-300 bg-amber-950/60 px-2.5 py-1 rounded border border-amber-900/80">
                      <Filter className="w-3.5 h-3.5 text-amber-500" />
                      <span className="font-semibold">×{alert.duplicateCount} Muted</span>
                    </div>

                    <div className="flex items-center gap-1 text-zinc-500">
                      <Clock className="w-3.5 h-3.5 text-amber-500" />
                      <span className="font-semibold text-zinc-100 tabular-nums">{remainingSec}s</span>
                      <span className="text-[10px] text-zinc-500">left</span>
                    </div>
                  </div>

                  {/* Progress Timer Bar */}
                  <div className="w-full h-1.5 bg-[#232324] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 rounded-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Footer Action */}
                  <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1">
                    <span>Similarity Match: {(alert.similarityScore * 100).toFixed(0)}%</span>
                    <span className="flex items-center gap-0.5 text-zinc-100 group-hover:translate-x-0.5 transition-transform font-semibold">
                      Inspect Trace <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
