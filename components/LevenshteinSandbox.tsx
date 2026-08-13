'use client';

import React, { useState } from 'react';
import {
  SlidersIcon,
  SparkleIcon,
  CheckCircleIcon,
  XCircleIcon,
  FlaskIcon,
} from '@phosphor-icons/react';
import { calculateLevenshteinDistance, calculateSimilarityScore } from '@/lib/levenshtein';
import { cyberAudio } from '@/lib/audio';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

export function LevenshteinSandbox() {
  const [str1, setStr1] = useState('Bad Gateway: Upstream order-processing node non-responsive');
  const [str2, setStr2] = useState('Bad Gateway: Upstream order-worker timed out after 30s');
  const [threshold, setThreshold] = useState(15);

  const distance = calculateLevenshteinDistance(str1, str2);
  const similarity = calculateSimilarityScore(str1, str2);
  const isMatch = distance <= threshold;

  const presets = [
    {
      name: 'Order Processor Timeout Variant',
      s1: 'Bad Gateway: Upstream order-processing node non-responsive',
      s2: 'Bad Gateway: Upstream order-worker timed out after 30s',
      t: 15,
    },
    {
      name: 'Database Pool Exhaustion',
      s1: 'Database connection timeout (pool exhausted)',
      s2: 'Failed to connect to primary DB: timeout',
      t: 20,
    },
    {
      name: 'Auth Token Expiration',
      s1: 'Internal Server Error: Payment token validation exception',
      s2: 'Internal Server Error: Auth service worker restart loop',
      t: 25,
    },
  ];

  const applyPreset = (preset: (typeof presets)[0]) => {
    cyberAudio.playClick();
    setStr1(preset.s1);
    setStr2(preset.s2);
    setThreshold(preset.t);
  };

  return (
    <div className="h-full flex flex-col glass-panel rounded-2xl p-6 overflow-y-auto border border-[#232324] shadow-sm relative space-y-6">
      {/* Sandbox / Live-Impact Banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-900/40 bg-amber-950/30 p-4">
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
          <FlaskIcon size={16} weight="bold" className="text-amber-400" />
        </div>
        <div>
          <p className="text-xs font-bold text-amber-300 tracking-tight font-mono uppercase">
            Similarity Sandbox — Live-Impact Testing
          </p>
          <p className="text-[11px] text-amber-100/70 mt-1 leading-relaxed">
            Changes here are simulated only and do not affect the live telemetry
            stream. Use this sandbox to preview how the attenuation engine would
            treat a real incoming log: a match below the threshold is suppressed
            as a duplicate; above it, the alert is dispatched to your team.
          </p>
        </div>
      </div>

      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#232324] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2f2f2f] flex items-center justify-center text-amber-50">
            <SlidersIcon size={16} weight="bold" />
          </div>
          <div>
            <h2 className="text-base font-bold text-zinc-100 tracking-tight">Interactive Distance Evaluator</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Testing Fuzzy Levenshtein String Similarity &amp; Attenuation Thresholds
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => applyPreset(p)}
              className="px-3 py-1.5 rounded-xl border border-[#2f2f2f] bg-[#212121] hover:bg-[#2f2f2f] text-xs font-mono text-zinc-300 font-semibold transition-all tactile-btn"
            >
              Preset {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Main Evaluator Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: String Comparison Inputs */}
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider">
              Telemetry String A (Previous Ingest Baseline)
            </label>
            <textarea
              value={str1}
              onChange={(e) => setStr1(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl glass-input font-mono text-xs text-zinc-100 placeholder-zinc-505 focus:outline-none resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider">
              Telemetry String B (New Incoming Log)
            </label>
            <textarea
              value={str2}
              onChange={(e) => setStr2(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl glass-input font-mono text-xs text-zinc-100 placeholder-zinc-505 focus:outline-none resize-none"
            />
          </div>

          {/* Threshold Slider */}
          <div className="p-4 rounded-xl bg-[#171717] border border-[#232324] space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-300 font-bold uppercase">Attenuation Threshold:</span>
              <span className="text-zinc-100 font-bold text-sm">{threshold} edits max</span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full h-2 bg-[#2f2f2f] rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
              <span>Strict (1 edit)</span>
              <span>Fuzzy (25 edits)</span>
              <span>Relaxed (50 edits)</span>
            </div>
          </div>
        </div>

        {/* Right Col: Distance Calculation Output Card */}
        <div className="p-6 rounded-xl bg-[#0d0d0d] border border-[#232324] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 uppercase tracking-wider mb-4">
              <SparkleIcon size={16} weight="bold" className="text-amber-500" />
              <span>Levenshtein Calculation Result</span>
            </div>

            {/* Edit Distance Number */}
            <div className="p-4 rounded-xl bg-[#171717] border border-[#232324] text-center space-y-1">
              <div className="text-3xl font-extrabold font-mono text-zinc-100 tabular-nums">
                {distance}
              </div>
              <div className="text-[11px] text-zinc-500 font-mono flex items-center justify-center gap-1.5">
                Edit Distance Operations
                <InfoIconTooltip label="The minimum number of single-character edits (insert, delete, substitute) needed to turn String A into String B. Lower = more similar." />
              </div>
            </div>

            {/* Similarity Percentage */}
            <div className="mt-4 p-4 rounded-xl bg-[#171717] border border-[#232324] text-center space-y-1">
              <div className="text-2xl font-bold font-mono text-amber-500 tabular-nums">
                {similarity.toFixed(1)}%
              </div>
              <div className="text-[11px] text-zinc-500 font-mono flex items-center justify-center gap-1.5">
                String Similarity Index
                <InfoIconTooltip label="Percentage of characters that are the same between both strings. 100% = identical; 0% = completely different." />
              </div>
            </div>
          </div>

          {/* Verdict Match Banner */}
          <div
            className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
              isMatch
                ? 'bg-amber-950/60 border-amber-900/80 text-amber-300'
                : 'bg-rose-950/60 border-rose-900/80 text-rose-300'
            }`}
          >
            {isMatch ? (
              <CheckCircleIcon size={28} weight="bold" className="shrink-0 text-amber-500" />
            ) : (
              <XCircleIcon size={28} weight="bold" className="shrink-0 text-rose-500" />
            )}

            <div>
              <div className="text-xs font-bold tracking-tight">
                {isMatch ? 'ATTENUATED (MUTED)' : 'DISPATCHED (NO MATCH)'}
              </div>
              <p className="text-[11px] opacity-80 mt-0.5">
                {isMatch
                  ? `Edit distance ${distance} <= threshold ${threshold}. Duplicate alert muted.`
                  : `Edit distance ${distance} > threshold ${threshold}. Alert escalated.`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
