'use client';

import React from 'react';
import { ServiceStat } from '@/lib/types';

interface ServiceBreakdownProps {
  services: ServiceStat[];
}

export function ServiceBreakdownTable({ services }: ServiceBreakdownProps) {
  const defaultServices: ServiceStat[] = services.length > 0 ? services : [
    { serviceName: 'order-processor', totalLogs: 1250, suppressed: 1230, forwarded: 20, reductionPercentage: 98.4 },
    { serviceName: 'payment-api', totalLogs: 840, suppressed: 790, forwarded: 50, reductionPercentage: 94.1 },
    { serviceName: 'auth-service', totalLogs: 520, suppressed: 460, forwarded: 60, reductionPercentage: 88.5 },
    { serviceName: 'notification-svc', totalLogs: 390, suppressed: 387, forwarded: 3, reductionPercentage: 99.2 },
    { serviceName: 'db-cluster-primary', totalLogs: 980, suppressed: 810, forwarded: 170, reductionPercentage: 82.7 },
  ];

  return (
    <section className="glass-panel rounded-lg p-6 flex flex-col justify-between border border-white/10 select-none mb-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-[16px] text-white font-bold tracking-tight">Geographic &amp; Microservice Matrix</h3>
          <p className="text-[12px] text-[#D1D1D6] font-mono">Active node attenuation stats</p>
        </div>
        <div className="text-right">
          <div className="text-[20px] font-bold text-[#84CC16] font-mono leading-none">346</div>
          <div className="text-[10px] uppercase text-[#D1D1D6] font-mono mt-0.5">Active Nodes</div>
        </div>
      </div>

      {/* Grid dot map representation */}
      <div className="h-[120px] bg-black/40 rounded border border-white/5 mb-4 relative overflow-hidden flex items-center justify-center p-2">
        <div className="grid grid-cols-[repeat(25,minmax(0,1fr))] grid-rows-[repeat(10,minmax(0,1fr))] gap-[2px] w-full h-full opacity-60">
          {Array.from({ length: 250 }).map((_, i) => {
            const isLand = (i % 7 === 0 || i % 11 === 0 || i % 13 === 0);
            const isActive = isLand && (i % 5 === 0);
            return (
              <div
                key={i}
                className={`w-1.5 h-1.5 rounded-full ${
                  isActive
                    ? 'bg-[#84CC16] shadow-[0_0_4px_rgba(132,204,22,0.8)]'
                    : isLand
                    ? 'bg-white/20'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
        </div>
        <div className="absolute bottom-2 left-3 text-[10px] text-zinc-400 font-mono flex items-center gap-1.5 bg-black/60 px-2 py-0.5 rounded border border-white/10">
          <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
          <span>Global Node Relay Network</span>
        </div>
      </div>

      {/* Services List */}
      <div className="space-y-2.5 font-mono text-xs">
        {defaultServices.map((svc) => (
          <div
            key={svc.serviceName}
            className="flex justify-between items-center border-b border-white/5 pb-2 hover:bg-white/[0.02] px-1 rounded transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[14px] text-zinc-400">dns</span>
              <span className="text-white font-bold">{svc.serviceName}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-zinc-500 text-[11px]">
                {svc.suppressed} / {svc.totalLogs} logs
              </span>
              <span
                className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                  svc.reductionPercentage >= 90
                    ? 'bg-[#84CC16]/20 text-[#84CC16] border border-[#84CC16]/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}
              >
                {svc.reductionPercentage}% muted
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
