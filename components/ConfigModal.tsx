'use client';

import React, { useState } from 'react';
import {
  XIcon,
  GearIcon,
  ClockIcon,
  GlobeIcon,
  FloppyDiskIcon,
  CheckIcon,
} from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppressionWindowMs: number;
  onUpdateWindowMs: (ms: number) => void;
}

export function ConfigModal({
  isOpen,
  onClose,
  suppressionWindowMs,
  onUpdateWindowMs,
}: ConfigModalProps) {
  const [windowSec, setWindowSec] = useState(Math.round(suppressionWindowMs / 1000));
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    cyberAudio.playClick();
    onUpdateWindowMs(windowSec * 1000);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-in fade-in duration-150 font-sans">
      <div className="w-full max-w-md glass-panel rounded-2xl p-6 border border-white/10 shadow-2xl space-y-6 relative overflow-hidden text-slate-100">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <GearIcon size={16} weight="bold" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">Engine Configuration</h3>
              <p className="text-xs text-slate-400 font-sans">AlertOps Attenuation Rules &amp; Timing</p>
            </div>
          </div>

          <button
            onClick={() => {
              cyberAudio.playClick();
              onClose();
            }}
            className="p-1.5 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 text-slate-400 hover:text-slate-100 transition-colors tactile-btn"
          >
            <XIcon size={16} weight="bold" />
          </button>
        </div>

        {/* Sliding Window Setting */}
        <div className="space-y-3">
          <label className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <ClockIcon size={14} weight="bold" className="text-amber-400" />
            Cooldown Sliding Window Duration
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={10}
              max={180}
              step={5}
              value={windowSec}
              onChange={(e) => setWindowSec(Number(e.target.value))}
              className="flex-1 h-2 bg-black/50 rounded-lg appearance-none cursor-pointer accent-amber-500 border border-white/10"
            />
            <span className="text-xs font-bold font-mono text-amber-400 w-16 text-right tabular-nums bg-black/40 px-2 py-1 rounded border border-white/10">
              {windowSec}s
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Duplicate microservice alerts within this window will be attenuated automatically.
          </p>
        </div>

        {/* Webhook Configuration Placeholder */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <label className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <GlobeIcon size={14} weight="bold" className="text-blue-400" />
            PagerDuty / Slack Webhook Endpoint
          </label>
          <input
            type="text"
            readOnly
            value="https://hooks.slack.com/services/T00/B00/AlertOpsProduction"
            className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 font-mono text-xs text-slate-400 cursor-not-allowed"
          />
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2.5">
          <button
            onClick={() => {
              cyberAudio.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 text-xs font-semibold transition-colors tactile-btn"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white border border-amber-400/40 font-mono font-bold text-xs transition-all tactile-btn shadow-[0_0_12px_rgba(245,158,11,0.3)]"
          >
            {saved ? (
              <>
                <CheckIcon size={16} weight="bold" className="text-white" />
                <span>Applied!</span>
              </>
            ) : (
              <>
                <FloppyDiskIcon size={16} weight="bold" />
                <span>Apply Engine Rules</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

