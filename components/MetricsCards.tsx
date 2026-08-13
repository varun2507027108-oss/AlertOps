'use client';

import React from 'react';
import { FilterStats } from '@/lib/types';
import { PulseIcon, ClockIcon, ShieldCheckIcon, ArrowRightIcon, LightningIcon } from '@phosphor-icons/react';

interface MetricsCardsProps {
  stats: FilterStats;
  theme?: 'dark' | 'light';
}

export function MetricsCards({ stats, theme = 'dark' }: MetricsCardsProps) {
  const isLight = theme === 'light';

  const noisePercentage = stats.noiseReductionPercentage;
  const rawLogsRate = Math.round(stats.currentLogRate * 60);
  const alertRate = Math.round(stats.currentAlertRate * 60);

  // Estimate hours of engineer time saved per day based on suppressed alert spam
  // (Assuming average 2 minutes lost context per duplicate alert notification)
  const estimatedHoursSaved = ((stats.totalAlertsSuppressed * 2) / 60).toFixed(1);

  const containerBase = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-xs'
    : 'bg-[#0d0d0d] border-[#232324] text-zinc-100';

  const boxStyle = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#171717] border-[#232324]';

  return (
    <div className={`border rounded-2xl p-5 font-sans transition-colors ${containerBase}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {/* Metric 1: Raw Telemetry Stream Ingest */}
        <div className={`p-4 rounded-xl border flex flex-col justify-between ${boxStyle}`}>
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium uppercase tracking-wider">Ingested Telemetry</span>
              <PulseIcon size={16} weight="bold" className="text-emerald-400" />
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-extrabold font-mono tracking-tight text-white tabular-nums">
                {stats.totalLogsReceived.toLocaleString()}
              </div>
              <div className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border bg-emerald-950/60 text-emerald-400 border-emerald-800 tabular-nums">
                {stats.currentLogRate} /s
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#232324] flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <LightningIcon size={14} weight="bold" className="text-emerald-400" /> Rate:
            </span>
            <span className="font-semibold text-zinc-200 tabular-nums">{rawLogsRate.toLocaleString()} logs/min</span>
          </div>
        </div>

        {/* Metric 2: Muted Noise Volume */}
        <div className={`p-4 rounded-xl border flex flex-col justify-between ${boxStyle}`}>
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium uppercase tracking-wider">Suppressed Duplicate Noise</span>
              <ShieldCheckIcon size={16} weight="bold" className="text-emerald-400" />
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-extrabold font-mono tracking-tight text-emerald-400 tabular-nums">
                {stats.totalAlertsSuppressed.toLocaleString()}
              </div>
              <div className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border bg-emerald-950/80 text-emerald-300 border-emerald-800">
                FATIGUE PREVENTED
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#232324] flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <ClockIcon size={14} weight="bold" className="text-emerald-400" /> Focus Time Saved:
            </span>
            <span className="font-bold text-emerald-400 tabular-nums">~{estimatedHoursSaved} hrs/day</span>
          </div>
        </div>

        {/* Metric 3: Noise Reduction Efficiency Ratio */}
        <div className={`p-4 rounded-xl border flex flex-col justify-between ${boxStyle}`}>
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium uppercase tracking-wider">Noise Reduction Efficiency</span>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border bg-amber-950/80 text-amber-300 border-amber-800">
                {noisePercentage > 80 ? 'HIGH RATIO' : 'BALANCED'}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-extrabold font-mono tracking-tight text-amber-450 flex items-baseline gap-1 tabular-nums">
                <span>{noisePercentage.toFixed(1)}</span>
                <span className="text-sm font-semibold text-zinc-400">%</span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#232324]">
            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, noisePercentage))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Metric 4: Dispatched Actionable Signals */}
        <div className={`p-4 rounded-xl border flex flex-col justify-between ${boxStyle}`}>
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium uppercase tracking-wider">Dispatched Incident Signals</span>
              <ArrowRightIcon size={16} weight="bold" className="text-amber-400" />
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-extrabold font-mono tracking-tight text-amber-450 tabular-nums">
                {stats.totalAlertsForwarded.toLocaleString()}
              </div>
              <div className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border bg-amber-950/80 text-amber-300 border-amber-800 tabular-nums">
                {stats.currentAlertRate} alert/s
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#232324] flex items-center justify-between text-[11px] text-zinc-400 font-mono">
            <span>Webhook Target:</span>
            <span className="font-semibold text-amber-450">Discord &amp; Webhook</span>
          </div>
        </div>
      </div>
    </div>
  );
}

