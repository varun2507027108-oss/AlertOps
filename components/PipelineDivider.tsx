'use client';

import React, { useState } from 'react';
import { FunnelIcon, BracketsAngleIcon, GaugeIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react';

interface PipelineDividerProps {
  levenshteinThreshold?: number;
  suppressionWindowSec?: number;
  activeStepIndex?: number;
  onStepClick?: (index: number) => void;
}

export function PipelineDivider({
  levenshteinThreshold = 10,
  suppressionWindowSec = 60,
  activeStepIndex: externalActiveStep,
  onStepClick,
}: PipelineDividerProps) {
  const [internalActiveStep, setInternalActiveStep] = useState(1);
  const activeStep = externalActiveStep !== undefined ? externalActiveStep : internalActiveStep;

  const handleSelect = (idx: number) => {
    setInternalActiveStep(idx);
    if (onStepClick) onStepClick(idx);
  };

  const steps = [
    {
      id: 0,
      title: 'Grouping',
      subtitle: 'Raw Ingest',
      icon: <FunnelIcon size={22} weight="bold" />,
      detail: 'Aggregates raw telemetry events by serviceName & errorCode',
    },
    {
      id: 1,
      title: 'Match',
      subtitle: `Pattern (Dist < ${levenshteinThreshold})`,
      icon: <BracketsAngleIcon size={22} weight="bold" />,
      detail: 'Levenshtein edit distance calculates similarity score',
    },
    {
      id: 2,
      title: 'Rate Limit',
      subtitle: `Cooldown (${suppressionWindowSec}s)`,
      icon: <GaugeIcon size={22} weight="bold" />,
      detail: 'Mutes repetitive noise within the active suppression window',
    },
    {
      id: 3,
      title: 'Dispatch',
      subtitle: 'Clean Output',
      icon: <PaperPlaneTiltIcon size={22} weight="bold" />,
      detail: 'Forwards actionable critical alerts to Discord / Webhooks',
    },
  ];

  return (
    <section className="glass-panel rounded-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden select-none mb-6">
      {steps.map((step, idx) => {
        const isActive = activeStep === idx;
        const isNext = idx < steps.length - 1;

        return (
          <div
            key={step.id}
            onClick={() => handleSelect(idx)}
            className="flex-1 text-center relative w-full md:w-auto cursor-pointer group/step"
          >
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-2 transition-all duration-200 z-10 relative ${
                isActive
                  ? 'bg-[#E07A5F]/20 border border-[#E07A5F] text-[#E07A5F] scale-105'
                  : 'bg-[#0f1411] border border-white/10 text-[#94A3B8] group-hover/step:text-[#F1F5F9] group-hover/step:border-white/20'
              }`}
            >
              <span className="flex items-center justify-center">{step.icon}</span>
            </div>

            <div className={`text-[13px] font-semibold ${isActive ? 'text-[#F1F5F9]' : 'text-[#94A3B8]'}`}>
              {step.title}
            </div>
            <div className="text-[11px] font-mono text-[#64748B] mt-0.5">{step.subtitle}</div>
            
            <div className="text-[10px] text-[#64748B] font-mono mt-1 max-w-[180px] mx-auto opacity-70 group-hover/step:opacity-100 transition-opacity">
              {step.detail}
            </div>

            {isNext && (
              <div className="hidden md:block absolute top-5 left-[50%] w-full h-[1px] bg-white/10 -z-0 pointer-events-none" />
            )}
          </div>
        );
      })}
    </section>
  );
}
