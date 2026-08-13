'use client';

import React, { useState, useEffect } from 'react';
import { CriticalAlert } from '@/lib/types';
import { SirenIcon, ClockIcon } from '@phosphor-icons/react';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

interface CriticalNowPanelProps {
  alerts: CriticalAlert[];
  onSelectAlert?: (alert: CriticalAlert) => void;
  maxItems?: number;
}

function severityRank(code: number): number {
  if (code >= 500) return 0;
  if (code === 429) return 1;
  return 2;
}

export function CriticalNowPanel({
  alerts,
  onSelectAlert,
  maxItems = 5,
}: CriticalNowPanelProps) {
  const [now, setNow] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const sorted = [...alerts].sort((a, b) => {
    const rankDiff = severityRank(a.errorCode) - severityRank(b.errorCode);
    if (rankDiff !== 0) return rankDiff;
    return b.timestamp - a.timestamp;
  });

  const top = sorted.slice(0, maxItems);

  return (
    <div className="glass-panel rounded-lg border border-white/10 p-5 select-none mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center">
            <SirenIcon size={16} weight="bold" className="text-[#EF4444]" />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-[#F1F5F9] tracking-tight flex items-center gap-2">
              Critical Now
              <span className="text-[10px] px-2 py-0.5 rounded bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30 font-mono font-bold">
                TOP {top.length}
              </span>
            </h2>
            <p className="text-[11px] text-[#A1A1AA] font-mono flex items-center gap-1">
              most urgent unmuted incidents, ranked by severity
              <InfoIconTooltip label="Incidents are ranked by severity: 500+ errors first, then 429 rate limits, then other codes; newest first within each tier." />
            </p>
          </div>
        </div>

        <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-[#64748B]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444] text-[#EF4444] animate-status-pulse" />
          LIVE SEVERITY RANKING
        </span>
      </div>

      {/* Incident Rows */}
      {top.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-black/30 p-6 text-center">
          <p className="text-[12px] font-mono text-[#A1A1AA]">No active incidents — all channels nominal</p>
        </div>
      ) : (
        <div className="space-y-2">
          {top.map((alert, idx) => {
            const isCritical = alert.errorCode >= 500;
            const isRateLimit = alert.errorCode === 429;
            const accent = isCritical ? '#EF4444' : isRateLimit ? '#F59E0B' : '#84CC16';
            const ageSec = now > 0 ? Math.max(0, Math.floor((now - alert.timestamp) / 1000)) : 0;
            const ageLabel = ageSec < 60 ? `${ageSec}s ago` : `${Math.floor(ageSec / 60)}m ago`;

            return (
              <div
                key={alert.id}
                onClick={() => onSelectAlert?.(alert)}
                className={`group flex items-center gap-3 rounded-lg border border-white/10 bg-black/30 hover:bg-black/50 transition-colors px-3.5 py-2.5 cursor-pointer ${
                  onSelectAlert ? 'cursor-pointer' : ''
                }`}
              >
                {/* Rank Number */}
                <span
                  className="w-6 h-6 rounded flex items-center justify-center text-[11px] font-mono font-bold shrink-0"
                  style={{ backgroundColor: `${accent}1A`, color: accent, border: `1px solid ${accent}40` }}
                >
                  {idx + 1}
                </span>

                {/* Error Code */}
                <span
                  className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border"
                  style={{ backgroundColor: `${accent}14`, color: accent, borderColor: `${accent}40` }}
                >
                  ERR_{alert.errorCode}
                </span>

                {/* Service + Message */}
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-mono font-bold text-[#84CC16] truncate">
                    [{alert.serviceName}]
                  </div>
                  <div className="text-[11px] text-[#E2E8F0] truncate font-mono">
                    {alert.message}
                  </div>
                </div>

                {/* Suppressed duplicates */}
                {alert.duplicateCount > 0 && (
                  <span className="shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#64748B] border border-white/10 font-mono font-bold">
                    ×{alert.duplicateCount + 1} duplicates
                  </span>
                )}

                {/* Age */}
                <span className="shrink-0 hidden md:flex items-center gap-1 text-[10px] font-mono text-[#64748B]">
                  <ClockIcon size={12} weight="bold" />
                  {ageLabel}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CriticalNowPanel;