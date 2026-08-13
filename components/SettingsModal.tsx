'use client';

import React, { useState } from 'react';
import { FilterConfig } from '@/lib/types';
import { GearIcon, XIcon, SlidersIcon, ClockIcon, RadioIcon, PaperPlaneTiltIcon, CheckIcon } from '@phosphor-icons/react';

interface SettingsModalProps {
  isOpen: boolean;
  config: FilterConfig;
  theme?: 'dark' | 'light';
  onClose: () => void;
  onSave: (newConfig: Partial<FilterConfig>) => void;
}

export function SettingsModal({ isOpen, config, theme = 'dark', onClose, onSave }: SettingsModalProps) {
  const [threshold, setThreshold] = useState(config.levenshteinThreshold);
  const [windowSec, setWindowSec] = useState(Math.round(config.suppressionWindowMs / 1000));
  const [intervalMs, setIntervalMs] = useState(config.generatorIntervalMs);
  const [webhookUrl, setWebhookUrl] = useState(config.discordWebhookUrl);
  const [discordEnabled, setDiscordEnabled] = useState(config.discordEnabled);

  if (!isOpen) return null;

  const isLight = theme === 'light';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      levenshteinThreshold: Number(threshold),
      suppressionWindowMs: Number(windowSec) * 1000,
      generatorIntervalMs: Number(intervalMs),
      discordWebhookUrl: webhookUrl,
      discordEnabled: Boolean(discordEnabled),
    });
    onClose();
  };

  const modalStyle = isLight
    ? 'bg-white border-slate-200 text-slate-800 shadow-xl'
    : 'bg-[#0c0e14] border-[#1e2333] text-slate-100 shadow-2xl';

  const headerStyle = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#08090e] border-[#1e2333]';

  const inputStyle = isLight
    ? 'bg-white text-slate-900 border-slate-300 focus:border-cyan-500'
    : 'bg-[#08090e] text-slate-100 border-[#1e2333] focus:border-cyan-500';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 font-sans animate-in fade-in duration-150">
      <div className={`border rounded-2xl max-w-lg w-full overflow-hidden ${modalStyle}`}>
        {/* Header */}
        <div className={`p-4.5 border-b flex items-center justify-between ${headerStyle}`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#121520] border border-[#1e2333] text-cyan-400">
              <GearIcon size={18} weight="bold" />
            </div>
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider">
              Filter Engine Configuration
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border border-transparent hover:border-[#1e2333] hover:bg-[#121520] text-slate-400 hover:text-slate-100 transition-colors"
          >
            <XIcon size={16} weight="bold" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-5 space-y-5 text-xs font-mono">
          {/* Setting 1: Levenshtein Distance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold flex items-center gap-2 font-sans text-slate-200">
                <SlidersIcon size={16} weight="bold" className="text-emerald-400" />
                Levenshtein Match Threshold
              </label>
              <span className="px-2.5 py-0.5 rounded border bg-emerald-950/60 border-emerald-800 text-emerald-400 font-bold">
                &lt; {threshold} chars
              </span>
            </div>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              If string edit distance between incoming log &amp; last incident is below this threshold, classify as repetitive noise.
            </p>
            <input
              type="range"
              min="1"
              max="30"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-emerald-400 h-1.5 bg-[#08090e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Setting 2: Rate Limiter Window */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold flex items-center gap-2 font-sans text-slate-200">
                <ClockIcon size={16} weight="bold" className="text-cyan-400" />
                Adaptive Suppression Window
              </label>
              <span className="px-2.5 py-0.5 rounded border bg-cyan-950/60 border-cyan-800 text-cyan-400 font-bold">
                {windowSec} seconds
              </span>
            </div>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              Time window repetitive logs for an error cluster are muted before allowing another critical alert.
            </p>
            <input
              type="range"
              min="5"
              max="300"
              step="5"
              value={windowSec}
              onChange={(e) => setWindowSec(Number(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-[#08090e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Setting 3: Generator Speed */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold flex items-center gap-2 font-sans text-slate-200">
                <RadioIcon size={16} weight="bold" className="text-amber-400" />
                Telemetry Ingest Stream Speed
              </label>
              <span className="px-2.5 py-0.5 rounded border bg-amber-950/60 border-amber-800 text-amber-400 font-bold">
                {intervalMs} ms
              </span>
            </div>
            <p className="text-slate-400 text-[11px] font-sans leading-relaxed">
              Frequency of simulated raw log emissions hitting the filter pipeline.
            </p>
            <input
              type="range"
              min="100"
              max="2000"
              step="100"
              value={intervalMs}
              onChange={(e) => setIntervalMs(Number(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-[#08090e] rounded-lg cursor-pointer"
            />
          </div>

          {/* Setting 4: Discord Webhook Integration */}
          <div className="space-y-2 border-t border-[#1e2333] pt-4">
            <div className="flex items-center justify-between">
              <label className="font-bold flex items-center gap-2 font-sans text-slate-200">
                <PaperPlaneTiltIcon size={16} weight="bold" className="text-indigo-400" />
                Discord Webhook Forwarding
              </label>
              <button
                type="button"
                onClick={() => setDiscordEnabled(!discordEnabled)}
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border transition-colors ${
                  discordEnabled
                    ? 'bg-indigo-950/60 border-indigo-800 text-indigo-300'
                    : 'bg-[#121520] border-[#1e2333] text-slate-500'
                }`}
              >
                {discordEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
            <input
              type="text"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              disabled={!discordEnabled}
              className={`w-full rounded-xl p-2.5 font-mono text-[11px] focus:outline-none border disabled:opacity-50 ${inputStyle}`}
            />
            <p className="text-[10px] text-slate-400 font-sans">
              When enabled, filtered critical signals dispatch real-time webhooks with rich embeds.
            </p>
          </div>

          {/* Modal Footer */}
          <div className="pt-3 border-t border-[#1e2333] flex items-center justify-end gap-2 font-sans">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-[#1e2333] bg-[#121520] text-slate-300 hover:bg-[#1a1e2e] text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400 transition-colors flex items-center gap-1.5"
            >
              <CheckIcon size={16} weight="bold" />
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
