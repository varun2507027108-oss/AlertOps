'use client';

import React, { useState } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from 'react-simple-maps';
import { cyberAudio } from '@/lib/audio';

const geoUrl =
  'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export type Region = {
  id: string;
  name: string;
  coordinates: [number, number];
  issues: number;
  critical: number;
  severity: 'normal' | 'elevated' | 'critical';
  services: {
    name: string;
    percentage: number;
  }[];
};

const regions: Region[] = [
  {
    id: 'india',
    name: 'India',
    coordinates: [78.9629, 20.5937],
    issues: 1248,
    critical: 87,
    severity: 'critical',
    services: [
      { name: 'payment-api', percentage: 48 },
      { name: 'auth-service', percentage: 27 },
      { name: 'checkout-api', percentage: 16 },
      { name: 'order-service', percentage: 9 },
    ],
  },
  {
    id: 'usa',
    name: 'United States',
    coordinates: [-98.5795, 39.8283],
    issues: 842,
    critical: 41,
    severity: 'elevated',
    services: [
      { name: 'auth-service', percentage: 38 },
      { name: 'payment-api', percentage: 31 },
      { name: 'checkout-api', percentage: 19 },
      { name: 'inventory-svc', percentage: 12 },
    ],
  },
  {
    id: 'europe',
    name: 'Germany (EU)',
    coordinates: [10.4515, 51.1657],
    issues: 593,
    critical: 24,
    severity: 'elevated',
    services: [
      { name: 'checkout-api', percentage: 42 },
      { name: 'payment-api', percentage: 29 },
      { name: 'user-service', percentage: 18 },
      { name: 'auth-service', percentage: 11 },
    ],
  },
  {
    id: 'singapore',
    name: 'Singapore',
    coordinates: [103.8198, 1.3521],
    issues: 311,
    critical: 8,
    severity: 'normal',
    services: [
      { name: 'inventory-svc', percentage: 36 },
      { name: 'payment-api', percentage: 29 },
      { name: 'order-service', percentage: 21 },
      { name: 'auth-service', percentage: 14 },
    ],
  },
  {
    id: 'brazil',
    name: 'Brazil',
    coordinates: [-51.9253, -14.235],
    issues: 184,
    critical: 5,
    severity: 'normal',
    services: [
      { name: 'user-service', percentage: 44 },
      { name: 'payment-api', percentage: 26 },
      { name: 'checkout-api', percentage: 18 },
      { name: 'auth-service', percentage: 12 },
    ],
  },
  {
    id: 'australia',
    name: 'Australia',
    coordinates: [133.7751, -25.2744],
    issues: 126,
    critical: 2,
    severity: 'normal',
    services: [
      { name: 'order-service', percentage: 41 },
      { name: 'payment-api', percentage: 28 },
      { name: 'auth-service', percentage: 19 },
      { name: 'inventory-svc', percentage: 12 },
    ],
  },
];

const severityColors = {
  normal: '#84CC16',
  elevated: '#F97316',
  critical: '#EF4444',
};

function getMarkerSize(issues: number) {
  if (issues >= 1000) return 8;
  if (issues >= 500) return 6.5;
  if (issues >= 200) return 5.5;
  return 4;
}

export function GeographicIncidentMap() {
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(regions[0]);
  const [hoveredRegion, setHoveredRegion] = useState<Region | null>(null);

  const totalIssues = regions.reduce((total, region) => total + region.issues, 0);

  return (
    <div className="glass-panel rounded-lg border border-white/10 bg-[#0B0F0C]/90 backdrop-blur-md overflow-hidden select-none font-sans mb-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b border-white/10 gap-2">
        <div>
          <h2 className="text-[16px] font-bold text-white tracking-tight">
            Geographic Incident Map
          </h2>
          <p className="mt-0.5 text-[12px] text-[#A1A1AA] font-mono">
            Live telemetry noise &amp; incident distribution by geographic origin
          </p>
        </div>

        <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded border border-white/10 self-start sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-[#84CC16] shadow-[0_0_8px_#84CC16] animate-pulse" />
          <span className="font-mono text-[11px] font-medium text-zinc-300">
            346 Active Relay Nodes
          </span>
        </div>
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
        {/* MAP CANVAS (Left 8 cols) */}
        <div className="lg:col-span-8 relative px-2 py-4 bg-black/40 flex items-center justify-center min-h-[300px]">
          {/* HOVER TOOLTIP OVERLAY */}
          {hoveredRegion && (
            <div className="absolute top-4 left-4 z-20 pointer-events-none rounded-lg border border-white/15 bg-[#0B0F0C]/95 backdrop-blur-md p-3 shadow-2xl font-mono text-xs text-white min-w-[180px]">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                <span className="font-bold">{hoveredRegion.name}</span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: severityColors[hoveredRegion.severity] }}
                />
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between text-zinc-400">
                  <span>Issues:</span>
                  <span className="text-white font-bold">{hoveredRegion.issues.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Critical:</span>
                  <span className="text-[#EF4444] font-bold">{hoveredRegion.critical.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          <ComposableMap
            projection="geoNaturalEarth1"
            projectionConfig={{ scale: 150 }}
            width={800}
            height={400}
            style={{ width: '100%', height: '100%' }}
          >
            {/* WORLD GEOGRAPHIES */}
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill="#111916"
                    stroke="#27312D"
                    strokeWidth={0.45}
                    style={{
                      default: { outline: 'none' },
                      hover: { fill: '#18231F', outline: 'none', transition: 'all 0.2s' },
                      pressed: { outline: 'none' },
                    }}
                  />
                ))
              }
            </Geographies>

            {/* INCIDENT MARKERS */}
            {regions.map((region) => {
              const color = severityColors[region.severity];
              const size = getMarkerSize(region.issues);
              const isSelected = selectedRegion?.id === region.id;

              return (
                <Marker
                  key={region.id}
                  coordinates={region.coordinates}
                  onMouseEnter={() => setHoveredRegion(region)}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => {
                    cyberAudio.playClick();
                    setSelectedRegion(region);
                  }}
                  style={{
                    default: { cursor: 'pointer' },
                    hover: { cursor: 'pointer' },
                    pressed: { cursor: 'pointer' },
                  }}
                >
                  {/* OUTER PULSE CIRCLES */}
                  <circle r={size * 3} fill={color} opacity={0.12} className="animate-ping" />
                  <circle r={size * 1.8} fill={color} opacity={0.2} />

                  {/* SELECTION HIGHLIGHT RING */}
                  {isSelected && (
                    <circle
                      r={size * 2.4}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                      strokeDasharray="2 2"
                    />
                  )}

                  {/* MAIN DOT */}
                  <circle
                    r={size}
                    fill={color}
                    opacity={0.95}
                    style={{ filter: `drop-shadow(0 0 6px ${color})` }}
                  />

                  {/* INNER CORE DOT */}
                  <circle r={Math.max(1.5, size * 0.35)} fill="#FFFFFF" />
                </Marker>
              );
            })}
          </ComposableMap>

          {/* MAP LEGEND */}
          <div className="absolute bottom-4 left-4 flex items-center gap-4 rounded-md border border-white/10 bg-[#0B0F0C]/90 px-3 py-1.5 backdrop-blur-md text-xs font-mono">
            <LegendDot color={severityColors.normal} label="Normal" />
            <LegendDot color={severityColors.elevated} label="Elevated" />
            <LegendDot color={severityColors.critical} label="Critical" />
          </div>
        </div>

        {/* RIGHT DETAILS PANEL (Right 4 cols) */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#080D0A] flex flex-col justify-between">
          {/* SELECTED REGION DETAILS */}
          {selectedRegion && (
            <div className="border-b border-white/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-[#A1A1AA] tracking-wider uppercase">
                  SELECTED REGION
                </span>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: severityColors[selectedRegion.severity],
                    boxShadow: `0 0 8px ${severityColors[selectedRegion.severity]}`,
                  }}
                />
              </div>

              <h3 className="mt-1.5 text-[17px] font-bold text-white tracking-tight">
                {selectedRegion.name}
              </h3>

              <div className="mt-3 grid grid-cols-2 gap-2 font-mono">
                <Stat label="Issues" value={selectedRegion.issues.toLocaleString()} color="#84CC16" />
                <Stat label="Critical" value={selectedRegion.critical.toLocaleString()} color="#EF4444" />
              </div>
            </div>
          )}

          {/* TOP SERVICES BREAKDOWN */}
          {selectedRegion && (
            <div className="p-4 flex-1 font-mono">
              <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider">
                  Top Services
                </span>
                <span className="text-[10px] text-zinc-500">ISSUE SHARE</span>
              </div>

              <div className="space-y-3">
                {selectedRegion.services.map((service) => (
                  <div key={service.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">{service.name}</span>
                      <span className="text-[#84CC16] font-bold">{service.percentage}%</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#84CC16] shadow-[0_0_6px_rgba(132,204,22,0.6)] transition-all duration-500"
                        style={{ width: `${service.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOOTER STATS */}
      <div className="grid grid-cols-3 border-t border-white/10 bg-[#080D0A]/80 font-mono">
        <FooterStat value={totalIssues.toLocaleString()} label="Issues Detected" color="#84CC16" />
        <FooterStat value="98" label="Regions Monitored" color="#FFFFFF" />
        <FooterStat value="5" label="Active Services" color="#F97316" />
      </div>
    </div>
  );
}

/* -------------------------------- */
/* SMALL HELPER COMPONENTS          */
/* -------------------------------- */

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="h-2 w-2 rounded-full"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 5px ${color}`,
        }}
      />
      <span className="text-[10px] text-zinc-400">{label}</span>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="rounded border border-white/10 bg-black/40 p-2">
      <div className="text-[10px] uppercase text-zinc-400">{label}</div>
      <div
        className="mt-0.5 text-[15px] font-bold"
        style={{ color: color || '#FFFFFF' }}
      >
        {value}
      </div>
    </div>
  );
}

function FooterStat({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <div className="px-5 py-3 border-r last:border-r-0 border-white/10">
      <div className="text-[20px] font-extrabold leading-none" style={{ color: color || '#84CC16' }}>
        {value}
      </div>
      <div className="mt-1 text-[10px] uppercase tracking-wider text-zinc-400">
        {label}
      </div>
    </div>
  );
}

export default GeographicIncidentMap;
