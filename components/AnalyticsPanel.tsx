'use client';

import React from 'react';
import { FilterStats } from '@/lib/types';
import {
  ChartBarIcon,
  LightningIcon,
  TrendDownIcon,
  CpuIcon,
  ArrowUpRightIcon,
  ShieldCheckIcon,
} from '@phosphor-icons/react';

interface AnalyticsPanelProps {
  stats: FilterStats;
}

export function AnalyticsPanel({ stats }: AnalyticsPanelProps) {
  const suppressionRate = stats.totalLogsReceived > 0
    ? (stats.totalAlertsSuppressed / stats.totalLogsReceived) * 100
    : 0;

  const mockServiceMetrics = [
    { name: 'payment-api', total: 420, muted: 380, rate: '90.4%' },
    { name: 'auth-service', total: 310, muted: 245, rate: '79.0%' },
    { name: 'order-processor', total: 580, muted: 490, rate: '84.4%' },
    { name: 'db-cluster-primary', total: 290, muted: 210, rate: '72.4%' },
    { name: 'notification-svc', total: 150, muted: 135, rate: '90.0%' },
  ];

  return (
    <div className="h-full flex flex-col glass-panel rounded-2xl p-6 overflow-y-auto border border-[#232324] shadow-sm relative space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[#232324] pb-4">
        <div className="w-9 h-9 rounded-xl bg-amber-950/60 border border-amber-900 flex items-center justify-center text-amber-400">
          <ChartBarIcon size={16} weight="bold" />
        </div>
        <div>
          <h2 className="text-base font-bold text-zinc-100 tracking-tight">Fatigue Reduction Metrics &amp; Analytics</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time noise attenuation performance &amp; dispatch efficiency statistics
          </p>
        </div>
      </div>

      {/* Top 3 Stat Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Attenuation Ratio */}
        <div className="p-5 rounded-xl bg-[#121212] border border-[#232324] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <LightningIcon size={16} weight="bold" className="text-amber-400" />
              Noise Reduction Efficiency
            </span>
            <TrendDownIcon size={16} weight="bold" className="text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-100 tabular-nums">
            {suppressionRate.toFixed(1)}%
          </div>
          <p className="text-[11px] text-zinc-500">
            Percentage of redundant microservice error storms muted automatically
          </p>
        </div>

        {/* Total Ingest Volume */}
        <div className="p-5 rounded-xl bg-[#121212] border border-[#232324] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-200 font-semibold">
              <CpuIcon size={16} weight="bold" className="text-zinc-400" />
              Total Telemetry Ingest
            </span>
            <ArrowUpRightIcon size={16} weight="bold" className="text-zinc-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-100 tabular-nums">
            {stats.totalLogsReceived}
          </div>
          <p className="text-[11px] text-zinc-500">
            Raw incoming error logs ingested into sliding window
          </p>
        </div>

        {/* Actionable Dispatches */}
        <div className="p-5 rounded-xl bg-[#84CC16]/10 border border-[#84CC16]/30 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-300">
            <span className="flex items-center gap-1.5 text-[#84CC16] font-semibold">
              <ShieldCheckIcon size={16} weight="bold" className="text-[#84CC16]" />
              Escalated Incident Alerts
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-[#84CC16]/20 text-[#84CC16] border border-[#84CC16]/40 font-mono font-bold">
              DISPATCHED
            </span>
          </div>
          <div className="text-3xl font-extrabold font-mono text-zinc-100 tabular-nums">
            {stats.totalAlertsForwarded}
          </div>
          <p className="text-[11px] text-zinc-400">
            Unique incident signatures forwarded to on-call engineer webhooks
          </p>
        </div>
      </div>

      {/* Service Efficiency Table */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider">
          Microservice Telemetry Attenuation Breakdown
        </h3>

        <div className="p-4 rounded-xl bg-[#121212] border border-[#232324] space-y-2 font-mono text-xs">
          <div className="grid grid-cols-4 p-2 text-zinc-500 font-semibold uppercase text-[10px] border-b border-[#232324]">
            <span>Service Name</span>
            <span>Raw Ingest</span>
            <span>Suppressed Count</span>
            <span>Efficiency</span>
          </div>

          {mockServiceMetrics.map((svc) => (
            <div
              key={svc.name}
              className="grid grid-cols-4 p-2.5 rounded-lg bg-black/30 border border-white/5 hover:bg-black/50 text-zinc-400 transition-colors items-center"
            >
              <span className="font-semibold text-zinc-200">[{svc.name}]</span>
              <span>{svc.total}</span>
              <span className="font-semibold text-amber-400">×{svc.muted}</span>
              <span className="text-emerald-400 font-bold">{svc.rate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}