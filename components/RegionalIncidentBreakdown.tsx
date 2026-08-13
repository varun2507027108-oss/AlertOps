'use client';

import React, { useState } from 'react';
import { TELEMETRY_REGIONS } from '@/lib/telemetryData';
import { TelemetryRegion } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

interface RegionalIncidentBreakdownProps {
  onSelectRegion?: (region: TelemetryRegion) => void;
}

export function RegionalIncidentBreakdown({
  onSelectRegion,
}: RegionalIncidentBreakdownProps) {
  const [selectedId, setSelectedId] = useState<string>(TELEMETRY_REGIONS[0].id);

  const handleRowClick = (region: TelemetryRegion) => {
    cyberAudio.playClick();
    setSelectedId(region.id);
    if (onSelectRegion) onSelectRegion(region);
  };

  return (
    <div className="glass-panel rounded-lg border border-white/10 bg-[#0B0F0C]/90 backdrop-blur-md overflow-hidden select-none font-sans mb-6 h-full flex flex-col justify-between">
      {/* HEADER */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h3 className="text-[16px] font-bold text-white tracking-tight">
            REGIONAL INCIDENT BREAKDOWN
          </h3>
          <p className="mt-0.5 text-[12px] text-[#A1A1AA] font-mono">
            Geographic distribution &amp; noise attenuation by active relay region
          </p>
        </div>

        <div className="font-mono text-[11px] text-zinc-400">
          <span>Total Regions: </span>
          <span className="text-white font-bold">{TELEMETRY_REGIONS.length}</span>
        </div>
      </div>

      {/* TABLE DATA */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left font-mono text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[11px] text-zinc-400 bg-black/40">
              <th className="py-2.5 px-4 font-bold uppercase">Region</th>
              <th className="py-2.5 px-3 font-bold uppercase text-right">Issues</th>
              <th className="py-2.5 px-3 font-bold uppercase text-right">Critical</th>
              <th className="py-2.5 px-3 font-bold uppercase text-right">Noise</th>
              <th className="py-2.5 px-4 font-bold uppercase">Top Service</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {TELEMETRY_REGIONS.map((region) => {
              const isSelected = selectedId === region.id;
              const statusColor =
                region.status === 'critical'
                  ? '#EF4444'
                  : region.status === 'elevated'
                  ? '#F97316'
                  : '#84CC16';

              return (
                <tr
                  key={region.id}
                  onClick={() => handleRowClick(region)}
                  className={`cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#84CC16]/10 text-white'
                      : 'hover:bg-white/5 text-zinc-300'
                  }`}
                >
                  <td className="py-2.5 px-4 flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{
                        backgroundColor: statusColor,
                        boxShadow: `0 0 6px ${statusColor}`,
                      }}
                    />
                    <div>
                      <div className="font-bold text-white text-[12px]">{region.name}</div>
                      <div className="text-[10px] text-zinc-500">{region.country}</div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-white">
                    {region.issues.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        region.critical > 20
                          ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40'
                          : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {region.critical}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="text-[#F97316] font-bold">
                      {region.noiseSuppressed}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-[#84CC16] font-medium text-[11px]">
                    {region.topService}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div className="px-5 py-2.5 border-t border-white/10 bg-black/40 text-[10px] font-mono text-zinc-400 flex items-center justify-between">
        <span>● Click row to inspect region telemetry</span>
        <span>Showing {TELEMETRY_REGIONS.length} regions</span>
      </div>
    </div>
  );
}

export default RegionalIncidentBreakdown;
