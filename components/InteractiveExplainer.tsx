'use client';

import React, { useState } from 'react';
import {
  LightbulbIcon,
  CaretDownIcon,
  CaretUpIcon,
  LightningIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  TerminalIcon,
  SlidersIcon,
  CheckCircleIcon,
  SparkleIcon,
  GitDiffIcon,
  PlusCircleIcon,
} from '@phosphor-icons/react';

interface InteractiveExplainerProps {
  theme?: 'dark' | 'light';
  levenshteinThreshold: number;
  onTriggerBurst: () => void;
  onOpenInjector: () => void;
  onOpenSettings: () => void;
}

function computeLevenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export function InteractiveExplainer({
  theme = 'dark',
  levenshteinThreshold,
  onTriggerBurst,
  onOpenInjector,
  onOpenSettings
}: InteractiveExplainerProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<'flow' | 'playground'>('flow');

  const [sampleLog1, setSampleLog1] = useState('Database query connection timeout on 10.0.4.12:5432');
  const [sampleLog2, setSampleLog2] = useState('Database query connection timeout on 10.0.4.19:5432');

  const distance = computeLevenshtein(sampleLog1, sampleLog2);
  const maxLen = Math.max(sampleLog1.length, sampleLog2.length, 1);
  const matchPercent = Math.max(0, Math.min(100, Math.round((1 - distance / maxLen) * 100)));
  const isSuppressed = distance < levenshteinThreshold;

  const isLight = theme === 'light';

  const containerStyle = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-xs'
    : 'bg-[#0f131d] border-[#1e2638] text-slate-100';

  const cardStyle = isLight
    ? 'bg-slate-50 border-slate-200'
    : 'bg-[#161c2b] border-[#1e2638]';

  const applyPreset = (log1: string, log2: string) => {
    setSampleLog1(log1);
    setSampleLog2(log2);
  };

  return (
    <div className={`border rounded-2xl p-5 transition-colors font-sans relative ${containerStyle}`}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className={`p-2.5 rounded-xl border shrink-0 ${
            isLight
              ? 'bg-amber-50 border-amber-200 text-amber-600'
              : 'bg-amber-950/60 border-amber-800 text-amber-400'
          }`}>
            <LightbulbIcon size={16} weight="bold" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight flex items-center flex-wrap gap-2">
              <span className="text-amber-400 uppercase font-mono text-xs">Filter Engine &amp; Distance Evaluator</span>
              <span className="text-slate-400 font-normal text-xs">â€¢ Real-time Noise Deduplication</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-sans leading-relaxed">
              Levenshtein edit distance matching and adaptive cooldown windowing prevent alert fatigue across microservices.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          {/* Navigation tab inside guide */}
          <div className={`flex items-center p-1 rounded-xl border text-xs font-sans ${
            isLight ? 'bg-slate-100 border-slate-200' : 'bg-[#080a0f] border-[#1e2638]'
          }`}>
            <button
              onClick={() => setActiveTab('flow')}
              className={`px-3 py-1 rounded-lg text-xs transition-all flex items-center gap-1.5 font-semibold ${
                activeTab === 'flow'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-emerald-400 border border-emerald-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SparkleIcon size={14} weight="bold" />
              <span>Pipeline Flow</span>
            </button>
            <button
              onClick={() => setActiveTab('playground')}
              className={`px-3 py-1 rounded-lg text-xs transition-all flex items-center gap-1.5 font-semibold ${
                activeTab === 'playground'
                  ? isLight ? 'bg-white text-slate-900 shadow-xs' : 'bg-[#161c2b] text-amber-400 border border-amber-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitDiffIcon size={14} weight="bold" />
              <span>Distance Calculator</span>
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2 rounded-xl border transition-colors ${
              isLight ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100' : 'bg-[#161c2b] border-[#1e2638] text-slate-300 hover:bg-[#1e2638]'
            }`}
            title={isExpanded ? 'Collapse guide' : 'Expand guide'}
          >
            {isExpanded ? <CaretUpIcon size={16} weight="bold" /> : <CaretDownIcon size={16} weight="bold" />}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-[#1e2638] space-y-4">
          {activeTab === 'flow' ? (
            <div>
              {/* 3 Step Visual Pipeline Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* Stage 1 */}
                <div className={`p-4 rounded-xl border space-y-2.5 ${cardStyle}`}>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-semibold uppercase text-emerald-400">
                      Raw Stream Ingest
                    </span>
                    <TerminalIcon size={16} weight="bold" className="text-emerald-400" />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Microservices emit high-velocity error logs during database or infrastructure degradation.
                  </p>
                  <div className="p-2.5 rounded-lg bg-[#0b0e16] border border-[#1e2638] text-[11px] font-mono text-emerald-300">
                    <code>auth-service: DB timeout on 10.0.4.12</code>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className={`p-4 rounded-xl border space-y-2.5 ${cardStyle}`}>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-semibold uppercase text-amber-400">
                      Distance Evaluation
                    </span>
                    <SlidersIcon size={16} weight="bold" className="text-amber-400" />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Edit distance is calculated against active incidents. Traces within threshold are suppressed.
                  </p>
                  <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-800 text-[11px] font-mono text-emerald-400 flex items-center justify-between">
                    <span>Edit Distance &lt; {levenshteinThreshold} chars</span>
                    <span className="font-semibold uppercase px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 text-[10px]">
                      MUTED
                    </span>
                  </div>
                </div>

                {/* Stage 3 */}
                <div className={`p-4 rounded-xl border space-y-2.5 ${cardStyle}`}>
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-xs font-semibold uppercase text-rose-400">
                      Actionable Signal Dispatch
                    </span>
                    <ShieldCheckIcon size={16} weight="bold" className="text-rose-400" />
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Only distinct primary incidents trigger notifications to Discord webhooks and on-call engineers.
                  </p>
                  <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-800 text-[11px] font-mono text-amber-300 flex items-center justify-between">
                    <span>Forwarded to Webhook</span>
                    <span className="font-semibold px-2 py-0.5 rounded bg-amber-950 text-amber-200 text-[10px]">
                      Ã—49 Muted
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-[#1e2638] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <span className="text-xs text-slate-400 flex items-center gap-1.5 font-sans">
                  <CheckCircleIcon size={16} weight="bold" className="text-emerald-400 shrink-0" />
                  <span>Simulate a 50-log outage burst or inject custom error payloads to test live suppression:</span>
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end font-sans">
                  <button
                    onClick={onTriggerBurst}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-800 bg-rose-950/60 text-rose-300 hover:bg-rose-900/60 transition-colors flex items-center gap-1.5"
                  >
                    <LightningIcon size={14} weight="bold" className="text-rose-400" />
                    <span>Outage Burst (50 Logs)</span>
                  </button>

                  <button
                    onClick={onOpenInjector}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 ${
                      isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-[#161c2b] border-[#1e2638] text-slate-200 hover:bg-[#1e2638]'
                    }`}
                  >
                    <PlusCircleIcon size={14} weight="bold" className="text-emerald-400" />
                    <span>Inject Custom Log</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Interactive Distance Sandbox */
            <div className={`p-4.5 rounded-xl border space-y-4 ${cardStyle}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold flex items-center gap-2 font-mono text-amber-400">
                    <GitDiffIcon size={16} weight="bold" />
                    Interactive Levenshtein Edit Distance Evaluator
                  </h3>
                  <p className="text-xs text-slate-400 font-sans mt-0.5">
                    Type two log strings to evaluate how edit distance classifies log noise versus distinct error events.
                  </p>
                </div>

                <button
                  onClick={onOpenSettings}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono border transition-colors flex items-center gap-1.5 shrink-0 ${
                    isLight ? 'bg-white border-slate-200 text-slate-700' : 'bg-[#080a0f] border-[#1e2638] text-slate-200 hover:bg-[#161c2b]'
                  }`}
                >
                  <SlidersIcon size={14} weight="bold" className="text-amber-400" />
                  <span>Threshold: {levenshteinThreshold} chars</span>
                </button>
              </div>

              {/* Sample Presets Bar */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-sans">
                <span className="text-slate-400 font-medium uppercase text-[10px] shrink-0">Presets:</span>
                <button
                  onClick={() => applyPreset(
                    'Database query connection timeout on 10.0.4.12:5432',
                    'Database query connection timeout on 10.0.4.19:5432'
                  )}
                  className="px-2.5 py-1 rounded-md border border-[#1e2638] bg-[#080a0f] text-slate-300 hover:text-white shrink-0 text-xs font-mono"
                >
                  IP Difference (Near-Duplicate)
                </button>
                <button
                  onClick={() => applyPreset(
                    'Payment gateway timeout for order #88491',
                    'Payment gateway timeout for order #88492'
                  )}
                  className="px-2.5 py-1 rounded-md border border-[#1e2638] bg-[#080a0f] text-slate-300 hover:text-white shrink-0 text-xs font-mono"
                >
                  Order ID Spike (Near-Duplicate)
                </button>
                <button
                  onClick={() => applyPreset(
                    'Database query connection timeout on 10.0.4.12:5432',
                    'Invalid JWT signature in authorization header'
                  )}
                  className="px-2.5 py-1 rounded-md border border-[#1e2638] bg-[#080a0f] text-slate-300 hover:text-white shrink-0 text-xs font-mono"
                >
                  Distinct Errors (New Alert)
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs font-sans">
                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
                    Log Message #1 (Last Seen Incident)
                  </label>
                  <input
                    type="text"
                    value={sampleLog1}
                    onChange={(e) => setSampleLog1(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-xl border font-mono focus:outline-none focus:ring-1 ${
                      isLight
                        ? 'bg-white text-slate-900 border-slate-300 focus:ring-amber-500'
                        : 'bg-[#080a0f] text-slate-100 border-[#1e2638] focus:ring-amber-500'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1.5">
                    Log Message #2 (Incoming Ingest)
                  </label>
                  <input
                    type="text"
                    value={sampleLog2}
                    onChange={(e) => setSampleLog2(e.target.value)}
                    className={`w-full p-2.5 text-xs rounded-xl border font-mono focus:outline-none focus:ring-1 ${
                      isLight
                        ? 'bg-white text-slate-900 border-slate-300 focus:ring-amber-500'
                        : 'bg-[#080a0f] text-slate-100 border-[#1e2638] focus:ring-amber-500'
                    }`}
                  />
                </div>
              </div>

              {/* Calculated Result Card */}
              <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans transition-colors ${
                isSuppressed
                  ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-800 text-rose-300'
              }`}>
                <div className="space-y-1">
                  <div className="text-xs font-bold uppercase flex items-center gap-1.5 font-mono">
                    {isSuppressed ? (
                      <>
                        <ShieldCheckIcon size={16} weight="bold" className="text-emerald-400" />
                        <span>Decision: Muted (Near-Duplicate Noise)</span>
                      </>
                    ) : (
                      <>
                        <ArrowRightIcon size={16} weight="bold" className="text-rose-400" />
                        <span>Decision: Dispatched (Distinct Incident)</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-normal">
                    {isSuppressed
                      ? `Edit distance (${distance} chars) is below threshold (< ${levenshteinThreshold} chars). Muted automatically.`
                      : `Edit distance (${distance} chars) exceeds threshold (â‰¥ ${levenshteinThreshold} chars). Recognized as a new distinct fault.`}
                  </p>
                </div>

                <div className="flex items-center gap-5 shrink-0 border-t sm:border-t-0 sm:border-l border-current/20 pt-2 sm:pt-0 sm:pl-5 font-mono">
                  <div className="text-right">
                    <span className="text-[10px] uppercase block opacity-70">Edit Distance</span>
                    <span className="text-xl font-bold">{distance} <span className="text-xs font-normal">chars</span></span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase block opacity-70">Similarity</span>
                    <span className="text-xl font-bold">{matchPercent}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

