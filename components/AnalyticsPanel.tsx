'use client';

import React from 'react';
import { FilterStats } from '@/lib/types';
import { BarChart3, Zap, ShieldCheck, TrendingDown, ArrowUpRight, Cpu } from 'lucide-react';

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
    <div className="h-full flex flex-col glass-panel rounded-2xl p-6 overflow-y-auto border border-[#e7e2d7] shadow-sm relative space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[#e7e2d7] pb-4">
        <div className="w-9 h-9 rounded-xl bg-stone-900 flex items-center justify-center text-amber-50">
          <BarChart3 className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-bold text-stone-900 tracking-tight">Fatigue Reduction Metrics &amp; Analytics</h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Real-time noise attenuation performance &amp; dispatch efficiency statistics
          </p>
        </div>
      </div>

      {/* Top 3 Stat Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Attenuation Ratio */}
        <div className="p-5 rounded-xl bg-amber-100/70 border border-amber-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-600">
            <span className="flex items-center gap-1.5 text-amber-900 font-semibold">
              <Zap className="w-4 h-4 text-amber-700" />
              Noise Reduction Efficiency
            </span>
            <TrendingDown className="w-4 h-4 text-amber-700" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-amber-900 tabular-nums">
            {suppressionRate.toFixed(1)}%
          </div>
          <p className="text-[11px] text-stone-600">
            Percentage of redundant microservice error storms muted automatically
          </p>
        </div>

        {/* Total Ingest Volume */}
        <div className="p-5 rounded-xl bg-[#fffdfa] border border-[#e7e2d7] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-500">
            <span className="flex items-center gap-1.5 text-stone-800 font-semibold">
              <Cpu className="w-4 h-4 text-stone-700" />
              Total Telemetry Ingest
            </span>
            <ArrowUpRight className="w-4 h-4 text-stone-700" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-stone-900 tabular-nums">
            {stats.totalLogsReceived}
          </div>
          <p className="text-[11px] text-stone-500">
            Raw incoming error logs ingested into sliding window
          </p>
        </div>

        {/* Actionable Dispatches */}
        <div className="p-5 rounded-xl bg-stone-900 text-stone-50 border border-stone-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-stone-300">
            <span className="flex items-center gap-1.5 text-stone-50 font-semibold">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Escalated Incident Alerts
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500 text-amber-950 font-mono font-bold">
              DISPATCHED
            </span>
          </div>
          <div className="text-3xl font-extrabold font-mono text-stone-50 tabular-nums">
            {stats.totalAlertsForwarded}
          </div>
          <p className="text-[11px] text-stone-400">
            Unique incident signatures forwarded to on-call engineer webhooks
          </p>
        </div>
      </div>

      {/* Service Efficiency Table */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-stone-500 uppercase tracking-wider">
          Microservice Telemetry Attenuation Breakdown
        </h3>

        <div className="p-4 rounded-xl bg-[#fffdfa] border border-[#e7e2d7] space-y-2 font-mono text-xs">
          <div className="grid grid-cols-4 p-2 text-stone-400 font-semibold uppercase text-[10px] border-b border-[#f4f0e8]">
            <span>Service Name</span>
            <span>Raw Ingest</span>
            <span>Muted Count</span>
            <span>Efficiency</span>
          </div>

          {mockServiceMetrics.map((svc) => (
            <div
              key={svc.name}
              className="grid grid-cols-4 p-2.5 rounded-lg bg-[#f8f5ee]/80 border border-[#e7e2d7]/60 hover:bg-[#f4f0e8] text-stone-700 transition-colors items-center"
            >
              <span className="font-semibold text-stone-900">[{svc.name}]</span>
              <span>{svc.total}</span>
              <span className="text-amber-800 font-semibold">×{svc.muted}</span>
              <span className="text-emerald-800 font-bold">{svc.rate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
