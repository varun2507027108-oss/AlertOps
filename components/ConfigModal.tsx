'use client';

import React, { useState } from 'react';
import {
  XIcon,
  GearIcon,
  ClockIcon,
  FloppyDiskIcon,
  CheckIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
  SlidersIcon,
} from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';
import { FilterConfig, CriticalAlert } from '@/lib/types';
import { sendDiscordWebhook } from '@/lib/discord-webhook';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: FilterConfig;
  onUpdateConfig: (newConfig: Partial<FilterConfig>) => void;
}

export function ConfigModal({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}: ConfigModalProps) {
  const [windowSec, setWindowSec] = useState(Math.round(config.suppressionWindowMs / 1000));
  const [threshold, setThreshold] = useState(config.levenshteinThreshold);
  const [webhookUrl, setWebhookUrl] = useState(config.discordWebhookUrl);
  const [discordEnabled, setDiscordEnabled] = useState(config.discordEnabled);

  const [saved, setSaved] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  if (!isOpen) return null;

  const handleTestDiscord = async () => {
    if (!webhookUrl) {
      setTestResult({ success: false, message: 'Please enter a webhook URL first.' });
      return;
    }

    setTestingWebhook(true);
    setTestResult(null);
    cyberAudio.playClick();

    const dummyAlert: CriticalAlert = {
      id: `test-${Date.now()}`,
      timestamp: Date.now(),
      serviceName: 'alertops-health-check',
      errorCode: 200,
      message: '✅ AlertOps Discord Integration Test: Middleware dispatch active and operating normally.',
      duplicateCount: 1,
      similarityScore: 0,
      lastSeenMessage: '✅ AlertOps Discord Integration Test: Middleware dispatch active and operating normally.',
      forwardedToDiscord: true,
      discordStatus: 'sent',
      reason: 'Manual Health Check Ping',
    };

    const res = await sendDiscordWebhook(webhookUrl, dummyAlert);
    setTestingWebhook(false);

    if (res.success) {
      cyberAudio.playAlert();
      setTestResult({ success: true, message: 'Test alert delivered to Discord!' });
    } else {
      cyberAudio.playError();
      setTestResult({ success: false, message: res.error || 'Failed to dispatch webhook.' });
    }
  };

  const handleSave = () => {
    cyberAudio.playClick();
    onUpdateConfig({
      suppressionWindowMs: windowSec * 1000,
      levenshteinThreshold: threshold,
      discordWebhookUrl: webhookUrl,
      discordEnabled: discordEnabled,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-in fade-in duration-150 font-sans">
      <div className="w-full max-w-lg glass-panel rounded-2xl p-6 border border-white/10 shadow-2xl space-y-6 relative overflow-hidden text-slate-100 max-h-[90vh] overflow-y-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <GearIcon size={16} weight="bold" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 tracking-tight">Engine Configuration</h3>
              <p className="text-xs text-slate-400 font-sans">AlertOps Attenuation Rules &amp; Integrations</p>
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

        {/* Levenshtein Threshold */}
        <div className="space-y-3 pt-3 border-t border-white/10">
          <label className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <SlidersIcon size={14} weight="bold" className="text-[#84CC16]" />
            Levenshtein Similarity Threshold
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 h-2 bg-black/50 rounded-lg appearance-none cursor-pointer accent-[#84CC16] border border-white/10"
            />
            <span className="text-xs font-bold font-mono text-[#84CC16] w-16 text-right tabular-nums bg-black/40 px-2 py-1 rounded border border-white/10">
              {threshold} edits
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Messages within {threshold} character changes are considered the same underlying issue.
          </p>
        </div>

        {/* Discord Webhook Integration */}
        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#5865F2]" />
              Discord Webhook Forwarding
            </label>
            <button
              type="button"
              onClick={() => {
                cyberAudio.playClick();
                setDiscordEnabled(!discordEnabled);
              }}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                discordEnabled ? 'bg-[#5865F2]' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  discordEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-black/40 border border-white/10 font-mono text-xs text-slate-200 focus:border-[#5865F2] focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-slate-400 font-mono">
                Forward deduplicated critical alerts directly to your Discord channel.
              </p>
              <button
                type="button"
                onClick={handleTestDiscord}
                disabled={testingWebhook || !webhookUrl}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5865F2]/20 hover:bg-[#5865F2]/30 text-[#5865F2] border border-[#5865F2]/40 text-xs font-mono font-semibold transition-all disabled:opacity-50 shrink-0"
              >
                <PaperPlaneTiltIcon size={12} weight="bold" />
                {testingWebhook ? 'Sending...' : 'Test Webhook'}
              </button>
            </div>

            {testResult && (
              <div
                className={`p-2.5 rounded-xl text-xs font-mono flex items-center gap-2 ${
                  testResult.success
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                }`}
              >
                {testResult.success ? (
                  <CheckIcon size={14} weight="bold" />
                ) : (
                  <WarningCircleIcon size={14} weight="bold" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}
          </div>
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


