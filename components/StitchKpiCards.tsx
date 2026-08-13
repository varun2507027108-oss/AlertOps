'use client';

import React from 'react';
import {
  WaveformIcon,
  FunnelSimpleIcon,
  PaperPlaneTiltIcon,
  ArrowUpIcon,
} from '@phosphor-icons/react';
import { FilterStats } from '@/lib/types';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

interface StitchKpiCardsProps {
  stats: FilterStats;
  suppressionWindowMs?: number;
}

export function StitchKpiCards({ stats, suppressionWindowMs = 60000 }: StitchKpiCardsProps) {
  const suppressionRate = stats.totalLogsReceived > 0
    ? (stats.totalAlertsSuppressed / stats.totalLogsReceived) * 100
    : 0;

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 select-none">
      {/* KPI Card 1: Total Alerts Received */}
      <div className="glass-panel rounded-lg p-6 flex flex-col gap-2 hover:bg-white/[0.02] transition-colors duration-200">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] text-[#94A3B8] uppercase tracking-widest font-bold font-mono">
            Total Alerts Received
          </span>
          <WaveformIcon size={20} weight="bold" className="text-[#94A3B8]" />
        </div>
        <div className="text-[36px] font-extrabold text-[#F1F5F9] font-mono leading-none tabular-nums">
          {stats.totalLogsReceived.toLocaleString()}
        </div>
        <div className="text-[12px] font-mono text-[#64748B] flex items-center justify-between mt-2">
          <span className="flex items-center gap-1.5">
            raw signals from all services
            <InfoIconTooltip label="Every log line received across all monitored services, including duplicates and noise, before the filter engine runs." />
          </span>
          <span className="text-[#94A3B8] flex items-center bg-white/5 px-2 py-0.5 rounded font-medium text-[11px]">
            <ArrowUpIcon size={13} weight="bold" className="mr-0.5 text-[#94A3B8]" />
            {stats.currentLogRate} logs/s
          </span>
        </div>

        {/* Live Micro-bar sparkline - Muted Grey */}
        <div className="mt-4 h-10 flex items-end gap-1 w-full">
          <div className="w-full grey-bar h-[35%] rounded-t-sm" />
          <div className="w-full grey-bar h-[50%] rounded-t-sm" />
          <div className="w-full grey-bar h-[40%] rounded-t-sm" />
          <div className="w-full grey-bar h-[70%] rounded-t-sm" />
          <div className="w-full grey-bar h-[60%] rounded-t-sm" />
          <div className="w-full grey-bar h-[85%] rounded-t-sm" />
          <div className="w-full grey-bar h-[100%] rounded-t-sm" />
        </div>
      </div>

      {/* KPI Card 2: Duplicates Filtered Out */}
      <div className="glass-panel rounded-lg p-6 flex flex-col gap-2 hover:bg-white/[0.02] transition-colors duration-200">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] text-[#94A3B8] uppercase tracking-widest font-bold font-mono">
            Duplicates Filtered Out
          </span>
          <FunnelSimpleIcon size={20} weight="bold" className="text-[#E07A5F]" />
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[36px] font-extrabold text-[#F1F5F9] font-mono leading-none tabular-nums">
            {stats.totalAlertsSuppressed.toLocaleString()}
          </div>
          <div className="copper-badge px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold">
            {suppressionRate.toFixed(1)}% noise muted
          </div>
        </div>
        <div className="text-[12px] font-mono text-[#64748B] mt-2 flex items-center gap-1.5">
          redundant error traces muted
          <InfoIconTooltip label="These are repeat alerts for the same underlying issue, automatically suppressed so your team isn't spammed." />
        </div>

        {/* Live Copper sparkline */}
        <div className="mt-4 h-10 flex items-end gap-1 w-full">
          <div className="w-full copper-bar h-[80%] rounded-t-sm" />
          <div className="w-full copper-bar h-[95%] rounded-t-sm" />
          <div className="w-full copper-bar h-[85%] rounded-t-sm" />
          <div className="w-full copper-bar h-[100%] rounded-t-sm" />
          <div className="w-full copper-bar h-[70%] rounded-t-sm" />
          <div className="w-full copper-bar h-[50%] rounded-t-sm" />
          <div className="w-full copper-bar h-[30%] rounded-t-sm" />
        </div>
      </div>

      {/* KPI Card 3: Alerts Sent to Team */}
      <div className="glass-panel rounded-lg p-6 flex flex-col gap-2 hover:bg-white/[0.02] transition-colors duration-200">
        <div className="flex justify-between items-start mb-2">
          <span className="text-[11px] text-[#94A3B8] uppercase tracking-widest font-bold font-mono">
            Alerts Sent to Team
          </span>
          <PaperPlaneTiltIcon size={20} weight="bold" className="text-[#94A3B8]" />
        </div>
        <div className="text-[36px] font-extrabold text-[#F1F5F9] font-mono leading-none tabular-nums">
          {stats.totalAlertsForwarded.toLocaleString()}
        </div>
        <div className="text-[12px] font-mono text-[#64748B] flex items-center justify-between mt-2">
          <span className="flex items-center gap-1.5">
            unique alerts forwarded
            <InfoIconTooltip label="Real, deduplicated incidents forwarded to on-call via webhook." />
          </span>
          <span className="text-[#E07A5F] flex items-center bg-[#E07A5F]/10 px-2 py-0.5 rounded font-medium text-[11px]">
            <ArrowUpIcon size={13} weight="bold" className="mr-0.5" />
            {stats.currentAlertRate} alerts/s
          </span>
        </div>
        <div className="mt-4 text-[11px] text-[#64748B] bg-black/30 p-2.5 rounded border border-white/5 font-mono flex justify-between">
          <span>Window: {Math.round(suppressionWindowMs / 1000)}s</span>
          <span>Active Services: {stats.activeServicesCount}</span>
        </div>
      </div>
    </section>
  );
}
