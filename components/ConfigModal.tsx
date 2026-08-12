'use client';

import React, { useState } from 'react';
import { X, Settings, Clock, Globe, Save, Check } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs select-none animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#0d0d0d] rounded-2xl p-6 border border-[#232324] shadow-2xl space-y-6 relative">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#232324] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#2f2f2f] flex items-center justify-center text-amber-50">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-100 tracking-tight">Engine Configuration</h3>
              <p className="text-xs text-zinc-500">AlertOps Attenuation Rules &amp; Timing</p>
            </div>
          </div>

          <button
            onClick={() => {
              cyberAudio.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-[#2f2f2f] bg-[#212121] hover:bg-[#2f2f2f] text-zinc-400 hover:text-zinc-100 transition-colors tactile-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sliding Window Setting */}
        <div className="space-y-3">
          <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-zinc-400" />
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
              className="flex-1 h-2 bg-[#2f2f2f] rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-sm font-bold font-mono text-zinc-100 w-16 text-right tabular-nums">
              {windowSec}s
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 font-mono">
            Duplicate microservice alerts within this window will be attenuated automatically.
          </p>
        </div>

        {/* Webhook Configuration Placeholder */}
        <div className="space-y-2 pt-2 border-t border-[#232324]">
          <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-zinc-400" />
            PagerDuty / Slack Webhook Endpoint
          </label>
          <input
            type="text"
            readOnly
            value="https://hooks.slack.com/services/T00/B00/AlertOpsProduction"
            className="w-full p-3 rounded-xl bg-[#171717] border border-[#232324] font-mono text-xs text-zinc-500 cursor-not-allowed"
          />
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-[#232324] flex items-center justify-end gap-3">
          <button
            onClick={() => {
              cyberAudio.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl border border-[#2f2f2f] bg-[#212121] text-zinc-300 hover:text-zinc-100 hover:bg-[#2f2f2f] text-xs font-semibold transition-colors tactile-btn"
          >
            Cancel
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#2f2f2f] hover:bg-zinc-800 text-white border border-[#3f3f46] font-semibold text-xs transition-all tactile-btn shadow-sm"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 text-amber-400" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Apply Engine Rules</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
