'use client';

import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ChartPoint } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

interface LiveChartProps {
  data: ChartPoint[];
}

export function LiveChart({ data }: LiveChartProps) {
  const [showSuppressed, setShowSuppressed] = useState(true);

  const latestPoint = data.length > 0 ? data[data.length - 1] : { rawLogs: 0, forwardedAlerts: 0, suppressedLogs: 0 };
  const rawRate = latestPoint?.rawLogs ?? 0;
  const alertRate = latestPoint?.forwardedAlerts ?? 0;
  const suppressedRate = Math.max(0, rawRate - alertRate);
  const percentBlocked = rawRate > 0 ? ((suppressedRate / rawRate) * 100).toFixed(1) : '100.0';

  const isSpike = alertRate > 0;

  return (
    <div className="glass-panel rounded-lg p-6 flex flex-col font-sans border border-white/10 select-none mb-6">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-[16px] text-white font-bold tracking-tight">Throughput Analysis</h3>
          <p className="text-[12px] text-[#D1D1D6] font-mono">
            Processed raw telemetry vs dispatched vs muted noise
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[12px] font-mono">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#84CC16] rounded-sm shadow-[0_0_6px_rgba(132,204,22,0.6)]" />
            <span className="text-[#D1D1D6]">Raw Ingest</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-3 h-1 bg-white/30 border-t border-dashed rounded" />
            <span className="text-[#D1D1D6]">Expected Baseline</span>
          </div>

          <button
            onClick={() => {
              cyberAudio.playClick();
              setShowSuppressed(!showSuppressed);
            }}
            className="px-2.5 py-1 rounded bg-black/40 border border-white/10 text-xs text-[#D1D1D6] hover:text-white transition-colors"
          >
            {showSuppressed ? 'Hide Muted' : 'Show Muted'}
          </button>
        </div>
      </div>

      {/* Health Indicator Pill */}
      <div
        className={`mb-4 p-3 rounded-lg border flex items-center justify-between font-mono text-xs ${
          isSpike
            ? 'bg-red-500/10 border-red-500/30 text-red-400'
            : 'bg-[#84CC16]/10 border-[#84CC16]/30 text-[#84CC16]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isSpike ? 'bg-red-500 animate-ping' : 'bg-[#84CC16]'}`} />
          <span className="font-bold uppercase">
            {isSpike ? 'ALERT DISPATCHED TO ON-CALL' : 'NOISE ATTENUATION OPTIMAL'}
          </span>
        </div>
        <div>
          <span>{percentBlocked}% noise muted</span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 sm:h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRawGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#84CC16" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#84CC16" stopOpacity={0.0} />
              </linearGradient>

              <linearGradient id="colorAlertsRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="time" stroke="#D1D1D6" fontSize={10} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
            <YAxis stroke="#D1D1D6" fontSize={10} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} allowDecimals={false} />

            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const raw = payload.find((p) => p.dataKey === 'rawLogs')?.value ?? 0;
                const alert = payload.find((p) => p.dataKey === 'forwardedAlerts')?.value ?? 0;
                const suppressed = Math.max(0, (raw as number) - (alert as number));
                const ratio = (raw as number) > 0 ? (((suppressed as number) / (raw as number)) * 100).toFixed(0) : 100;

                const hasAlert = (alert as number) > 0;

                return (
                  <div
                    className={`rounded-lg border shadow-2xl p-3 min-w-[200px] font-mono text-xs bg-[#080A09]/95 backdrop-blur-md ${
                      hasAlert ? 'border-red-500/50' : 'border-[#84CC16]/50'
                    }`}
                  >
                    <div className="flex justify-between items-center py-1 border-b border-white/10 mb-2 text-[10px] text-zinc-400">
                      <span className="font-bold uppercase">Point Detail</span>
                      <span>{label}</span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between items-center text-[#84CC16]">
                        <span>Raw Ingest</span>
                        <span className="font-bold">{raw} logs/s</span>
                      </div>

                      <div className="flex justify-between items-center text-zinc-300">
                        <span>Muted Noise</span>
                        <span className="font-bold">{suppressed} logs/s ({ratio}%)</span>
                      </div>

                      <div className={`flex justify-between items-center font-bold ${hasAlert ? 'text-red-400' : 'text-zinc-400'}`}>
                        <span>Actionable Alert</span>
                        <span>{alert} alert/s</span>
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="rawLogs"
              stroke="#84CC16"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorRawGreen)"
              name="rawLogs"
              isAnimationActive={false}
            />

            {showSuppressed && (
              <Area
                type="monotone"
                dataKey="suppressedLogs"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={0}
                name="suppressedLogs"
                isAnimationActive={false}
              />
            )}

            <Area
              type="monotone"
              dataKey="forwardedAlerts"
              stroke="#EF4444"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorAlertsRed)"
              name="forwardedAlerts"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
