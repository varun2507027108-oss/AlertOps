'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import {
  TELEMETRY_REGIONS,
  SECONDARY_NODES,
  INCIDENT_DISTRIBUTION,
  GLOBAL_ERROR_SIGNATURES,
  TELEMETRY_ARCS,
  TelemetryArc,
} from '@/lib/telemetryData';
import { TelemetryRegion } from '@/lib/types';
import { cyberAudio } from '@/lib/audio';

const Globe = dynamic(() => import('react-globe.gl'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center font-mono text-xs text-[#94A3B8]">
      <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping mr-2" />
      Initializing 3D Telemetry Grid...
    </div>
  ),
});

const statusColors = {
  normal: '#84CC16',
  elevated: '#F59E0B',
  critical: '#EF4444',
};

// Generates a minimal dark texture matching the AlertOps canvas base (#060807) with subtle lat/long grid
function createDarkGlobeTexture(): string {
  if (typeof window === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Solid dark sphere background (#060807)
    ctx.fillStyle = '#060807';
    ctx.fillRect(0, 0, 256, 128);

    // Faint latitude & longitude grid lines (subtle moss-slate)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 0.75;

    // Longitude lines (vertical)
    for (let x = 0; x <= 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }

    // Latitude lines (horizontal)
    for (let y = 0; y <= 128; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    return canvas.toDataURL();
  }
  return '';
}

interface GlobalTelemetryNetworkProps {
  onRegionSelect?: (region: TelemetryRegion | null) => void;
  isOutageActive?: boolean;
}

export function GlobalTelemetryNetwork({
  onRegionSelect,
  isOutageActive = false,
}: GlobalTelemetryNetworkProps) {
  const globeRef = useRef<any>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const [darkTextureUrl, setDarkTextureUrl] = useState<string>('');
  const [countriesData, setCountriesData] = useState<any>(null);
  const [selectedRegion, setSelectedRegion] = useState<TelemetryRegion | null>(TELEMETRY_REGIONS[0]);
  const [hoveredRegion, setHoveredRegion] = useState<TelemetryRegion | null>(null);
  const [globeDimensions, setGlobeDimensions] = useState({ width: 340, height: 320 });
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize base dark texture & fetch GeoJSON country boundaries
  useEffect(() => {
    let cancelled = false;
    // Texture creation touches the DOM; defer so state updates happen in a callback
    Promise.resolve()
      .then(() => createDarkGlobeTexture())
      .then((url) => {
        if (!cancelled) setDarkTextureUrl(url);
      });

    fetch('/globe/countries.geojson')
      .then((res) => res.json())
      .then((data) => setCountriesData(data))
      .catch((err) => console.error('Failed to load countries GeoJSON:', err));

    return () => {
      cancelled = true;
    };
  }, []);

  // Responsive sizing for Left Globe column (approx 320-340px square)
  useEffect(() => {
    const updateDimensions = () => {
      if (leftColRef.current) {
        const w = leftColRef.current.clientWidth;
        setGlobeDimensions({
          width: w,
          height: 320,
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Configure OrbitControls: DISABLE ALL ZOOM so page scrolling is 100% unblocked!
  useEffect(() => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      if (controls) {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.25; // Slow, calm rotation (~0.25 deg/sec)
        controls.enableZoom = false; // Completely disable mouse wheel / touch zoom
        controls.enableRotate = true;
      }
    }
  }, [darkTextureUrl, countriesData]);

  // Handle user interaction pause/resume timer
  const handleUserInteraction = () => {
    if (globeRef.current) {
      const controls = globeRef.current.controls();
      if (controls) {
        controls.autoRotate = false;
      }
    }

    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }

    inactivityTimerRef.current = setTimeout(() => {
      if (globeRef.current) {
        const controls = globeRef.current.controls();
        if (controls) {
          controls.autoRotate = true;
        }
      }
    }, 5000);
  };

  const handleSelectRegion = (region: TelemetryRegion | null) => {
    cyberAudio.playClick();
    setSelectedRegion(region);
    if (onRegionSelect) onRegionSelect(region);

    if (region && globeRef.current) {
      handleUserInteraction();
      globeRef.current.pointOfView(
        { lat: region.lat, lng: region.lng, altitude: 1.8 },
        1000
      );
    }
  };

  // Combine Primary Hubs and Secondary Cluster Nodes for the 3D globe display
  const allNodesData = useMemo(() => {
    const primary = TELEMETRY_REGIONS.map((r) => ({ ...r, isSecondary: false }));
    const secondary = SECONDARY_NODES.map((n) => ({
      id: n.id,
      name: `Relay Cluster (${n.hubId})`,
      lat: n.lat,
      lng: n.lng,
      status: n.status,
      isSecondary: true,
    }));
    return [...primary, ...secondary];
  }, []);

  // Filter active arcs when a region is selected
  const activeArcs = useMemo(() => {
    if (!selectedRegion) return TELEMETRY_ARCS;
    return TELEMETRY_ARCS.filter(
      (arc) => arc.fromId === selectedRegion.id || arc.toId === selectedRegion.id
    );
  }, [selectedRegion]);

  return (
    <div className="glass-panel rounded-2xl border border-white/10 select-none font-sans mb-6 relative overflow-hidden shadow-2xl">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-3.5 border-b border-white/10 gap-3 relative z-10 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-emerald-400 font-mono font-bold text-xs">
            [GLOBAL.COMMAND]
          </div>
          <div>
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase text-[#F1F5F9] flex items-center gap-2">
              Global Incident Command
            </h2>
            <p className="mt-0.5 text-[11px] text-[#94A3B8] font-sans">
              Geographic incident intelligence &amp; telemetry hub status across monitored regions
            </p>
          </div>
        </div>

        {/* STATUS BADGE */}
        <div
          className={`flex items-center gap-2 px-3 py-1 rounded-md font-mono text-xs border ${
            isOutageActive
              ? 'bg-rose-950/80 border-rose-800 text-rose-300'
              : 'copper-badge'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isOutageActive
                ? 'bg-[#EF4444] shadow-[0_0_8px_#EF4444] animate-ping'
                : 'bg-[#84CC16] shadow-[0_0_8px_#84CC16] animate-pulse'
            }`}
          />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            {isOutageActive ? 'DEGRADED' : 'NETWORK OPERATIONAL'}
          </span>
        </div>
      </div>

      {/* 3-COLUMN COMMAND CENTER LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[320px]">
        {/* COLUMN 1: 3D GLOBE ENGINE (Left Column, ~42% width) */}
        <div
          ref={leftColRef}
          onMouseDown={handleUserInteraction}
          onMouseEnter={handleUserInteraction}
          onMouseMove={handleUserInteraction}
          onTouchStart={handleUserInteraction}
          className="lg:col-span-5 relative flex items-center justify-center bg-black/20 border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden"
          style={{ height: 320 }}
        >
          {/* HOVER TOOLTIP OVERLAY */}
          {hoveredRegion && (
            <div className="absolute top-3 left-3 z-30 pointer-events-none rounded-xl border border-white/15 bg-[#0A0E0C]/90 backdrop-blur-md p-3 shadow-2xl font-mono text-xs text-slate-100 min-w-[190px]">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                <span className="font-bold text-[#F1F5F9]">{hoveredRegion.name}</span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: statusColors[(hoveredRegion.status || 'normal') as keyof typeof statusColors],
                    boxShadow: `0 0 6px ${statusColors[(hoveredRegion.status || 'normal') as keyof typeof statusColors]}`,
                  }}
                />
              </div>
              {'issues' in hoveredRegion && (
                <div className="space-y-1 text-[11px]">
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Issues:</span>
                    <span className="text-[#F1F5F9] font-bold">{hoveredRegion.issues?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Critical:</span>
                    <span className="text-[#EF4444] font-bold">{hoveredRegion.critical?.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3D GLOBE CANVAS */}
          {darkTextureUrl && (
            <Globe
              ref={globeRef}
              width={globeDimensions.width}
              height={globeDimensions.height}
              globeImageUrl={darkTextureUrl}
              backgroundColor="rgba(0,0,0,0)"
              atmosphereColor="#84CC16"
              atmosphereAltitude={0.05}
              polygonsData={countriesData ? countriesData.features : []}
              polygonCapColor={(d: any) =>
                d === hoveredRegion ? 'rgba(132, 204, 22, 0.15)' : 'rgba(0,0,0,0)'
              }
              polygonSideColor={() => 'rgba(0,0,0,0)'}
              polygonStrokeColor={(d: any) =>
                d === hoveredRegion ? '#84CC16' : '#26332E'
              }
              polygonAltitude={0.005}
              onPolygonHover={(d: any) => {
                if (d) {
                  handleUserInteraction();
                }
              }}
              onPolygonClick={(d: any) => {
                if (d) {
                  handleUserInteraction();
                }
              }}
              pointsData={allNodesData}
              pointLat="lat"
              pointLng="lng"
              pointColor={(d: any) =>
                d?.isSecondary
                  ? 'rgba(132, 204, 22, 0.45)'
                  : statusColors[(d?.status || 'normal') as keyof typeof statusColors]
              }
              pointRadius={(d: any) =>
                d?.isSecondary
                  ? 0.4
                  : d?.status === 'critical'
                  ? 1.5
                  : d?.status === 'elevated'
                  ? 1.2
                  : 1.0
              }
              pointAltitude={(d: any) => (d?.isSecondary ? 0.01 : 0.02)}
              onPointClick={(d: any) => {
                if (d && !d.isSecondary) {
                  handleSelectRegion(d as TelemetryRegion);
                }
              }}
              onPointHover={(d: any) => {
                if (d) {
                  handleUserInteraction();
                }
                if (d && !d.isSecondary) {
                  setHoveredRegion(d as TelemetryRegion);
                } else {
                  setHoveredRegion(null);
                }
              }}
              ringsData={TELEMETRY_REGIONS.filter((r) => r.status !== 'normal')}
              ringLat="lat"
              ringLng="lng"
              ringColor={(d: any) => statusColors[(d?.status || 'normal') as keyof typeof statusColors]}
              ringMaxRadius={(d: any) => (d?.status === 'critical' ? 7 : 4.5)}
              ringPropagationSpeed={1.4}
              ringRepeatPeriod={1400}
              arcsData={activeArcs}
              arcStartLat="startLat"
              arcStartLng="startLng"
              arcEndLat="endLat"
              arcEndLng="endLng"
              arcColor={(d: any) => statusColors[(d?.status || 'normal') as keyof typeof statusColors]}
              arcAltitude={0.22}
              arcStroke={0.5}
              arcDashLength={0.4}
              arcDashGap={0.2}
              arcDashAnimateTime={2000}
            />
          )}

          {/* BOTTOM LEGEND */}
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-3 rounded-lg border border-white/10 bg-[#0A0E0C]/85 px-3 py-1.5 backdrop-blur-md text-[11px] font-mono shadow-lg">
            <LegendItem color={statusColors.normal} label="Normal" />
            <LegendItem color={statusColors.elevated} label="Elevated" />
            <LegendItem color={statusColors.critical} label="Critical" />
          </div>
        </div>

        {/* COLUMN 2: SELECTED REGION ANALYSIS (Center Column, ~28% width) */}
        <div className="lg:col-span-3 flex flex-col justify-between p-4.5 bg-white/[0.01] border-b lg:border-b-0 lg:border-r border-white/10 font-mono text-xs text-slate-100">
          {selectedRegion ? (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <div className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-widest">
                    SELECTED REGION
                  </div>
                  <div className="text-[15px] font-bold text-[#F1F5F9] mt-0.5 flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: statusColors[selectedRegion.status],
                        boxShadow: `0 0 6px ${statusColors[selectedRegion.status]}`,
                      }}
                    />
                    <span>{selectedRegion.name}</span>
                  </div>
                  <div className="text-[10px] text-[#64748B]">{selectedRegion.country}</div>
                </div>

                <span
                  className="px-2 py-0.5 text-[9px] font-bold rounded border uppercase tracking-wider font-mono"
                  style={{
                    color: statusColors[selectedRegion.status],
                    borderColor: `${statusColors[selectedRegion.status]}40`,
                    backgroundColor: `${statusColors[selectedRegion.status]}15`,
                  }}
                >
                  {selectedRegion.status}
                </span>
              </div>

              {/* STAT CARDS */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-black/30 p-2.5 rounded-lg border border-white/10">
                  <div className="text-[9px] text-[#94A3B8] font-bold uppercase tracking-wider">ISSUES</div>
                  <div className="text-[15px] font-extrabold text-[#84CC16] mt-0.5 tabular-nums">
                    {selectedRegion.issues.toLocaleString()}
                  </div>
                </div>
                <div className="bg-black/30 p-2.5 rounded-lg border border-white/10">
                  <div className="text-[9px] text-[#94A3B8] font-bold uppercase tracking-wider">CRITICAL</div>
                  <div className="text-[15px] font-extrabold text-[#EF4444] mt-0.5 tabular-nums">
                    {selectedRegion.critical.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] bg-black/30 p-2.5 rounded-lg border border-white/10">
                <span className="text-[#94A3B8]">INCIDENT RATE</span>
                <span className="font-bold text-[#F59E0B]">↑ 18.4%</span>
              </div>

              {/* AFFECTED SERVICES - Sapphire Blue for Microservices per DESIGN.md */}
              <div>
                <div className="text-[9px] text-[#94A3B8] font-bold uppercase mb-2 tracking-widest">
                  AFFECTED SERVICES
                </div>
                <div className="space-y-2">
                  {selectedRegion.services.slice(0, 3).map((svc) => (
                    <div key={svc.name} className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-200">
                        <span className="text-slate-300">[{svc.name}]</span>
                        <span className="text-blue-400 font-bold">{svc.percentage}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full"
                          style={{ width: `${svc.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DOMINANT ERROR & LAST INCIDENT */}
              <div className="pt-2 border-t border-white/10 space-y-1.5 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">DOMINANT ERROR:</span>
                  <span className="px-2 py-0.5 rounded bg-rose-950/80 border border-rose-800 text-rose-300 font-bold text-[10px]">
                    503 DATABASE TIMEOUT
                  </span>
                </div>
                <div className="flex justify-between text-[#94A3B8]">
                  <span>LAST INCIDENT:</span>
                  <span className="text-slate-300 font-mono">18:43:48</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-[#64748B] text-[11px]">
              Click a hub on the globe to inspect region details
            </div>
          )}
        </div>

        {/* COLUMN 3: INCIDENT DISTRIBUTION & ERROR SIGNATURES (Right Column, ~30% width) */}
        <div className="lg:col-span-4 flex flex-col justify-between p-4.5 bg-black/20 font-mono text-xs text-slate-100 space-y-4">
          {/* TOP BOX: REGIONAL INCIDENT DISTRIBUTION */}
          <div>
            <div className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-widest mb-2.5 flex items-center justify-between">
              <span>INCIDENT DISTRIBUTION</span>
              <span className="text-[#64748B] font-normal">TOP REGIONS</span>
            </div>

            <div className="space-y-2">
              {INCIDENT_DISTRIBUTION.map((item) => (
                <div key={item.region} className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-300">
                    <span>{item.region}</span>
                    <span className="font-bold text-[#F1F5F9]">{item.count.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#F59E0B] rounded-full"
                      style={{ width: `${Math.round((item.count / item.maxCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM BOX: GLOBAL ERROR SIGNATURES */}
          <div className="pt-2.5 border-t border-white/10">
            <div className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-widest mb-2.5 flex items-center justify-between">
              <span>ERROR SIGNATURES</span>
              <span className="text-[#64748B] font-normal">GLOBAL ROOT CAUSE</span>
            </div>

            <div className="space-y-2">
              {GLOBAL_ERROR_SIGNATURES.map((err) => (
                <div key={err.code} className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-300">
                    <span>
                      <strong className="text-[#F1F5F9] mr-1.5 font-bold">{err.code}</strong>
                      <span className="text-[#94A3B8]">{err.label}</span>
                    </span>
                    <span className="font-bold" style={{ color: err.color }}>
                      {err.percentage}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${err.percentage}%`, backgroundColor: err.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTIVE ROUTES STRIP */}
      <div className="flex flex-wrap items-center justify-between px-5 py-2.5 border-t border-white/10 bg-black/40 font-mono text-xs select-none backdrop-blur-xs">
        <div className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-widest">
          ACTIVE ROUTES
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <ActiveRouteBadge route="MUM → SIN" status="critical" color="#EF4444" />
          <ActiveRouteBadge route="FRA → MUM" status="critical" color="#EF4444" />
          <ActiveRouteBadge route="US-E → FRA" status="elevated" color="#F59E0B" />
          <ActiveRouteBadge route="TOK → SIN" status="normal" color="#84CC16" />
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{
          backgroundColor: color,
          boxShadow: `0 0 6px ${color}`,
        }}
      />
      <span className="text-[11px] text-[#94A3B8] font-mono">{label}</span>
    </div>
  );
}

function ActiveRouteBadge({ route, status, color }: { route: string; status: string; color: string }) {
  return (
    <div className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded-md border border-white/10 transition-colors">
      <span
        className="w-1.5 h-1.5 rounded-full animate-pulse shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="font-bold text-[#F1F5F9] tracking-tight">{route}</span>
      <span className="text-[9px] uppercase font-bold" style={{ color }}>
        {status}
      </span>
    </div>
  );
}

export default GlobalTelemetryNetwork;



