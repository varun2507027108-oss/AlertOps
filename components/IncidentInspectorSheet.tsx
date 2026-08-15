'use client';

import React from 'react';
import { RawLog, CriticalAlert } from '@/lib/types';
import {
  XIcon,
  ShieldWarningIcon,
  FileTextIcon,
  CodeIcon,
  ClockIcon,
  HardDrivesIcon,
  StackIcon,
} from '@phosphor-icons/react';
import { cyberAudio } from '@/lib/audio';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

interface IncidentInspectorSheetProps {
  item: RawLog | CriticalAlert | null;
  onClose: () => void;
}

export function IncidentInspectorSheet({ item, onClose }: IncidentInspectorSheetProps) {
  if (!item) return null;

  const isAlert = 'duplicateCount' in item;
  const timeStr = new Date(item.timestamp).toLocaleString();

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs select-none transition-opacity">
      {/* Click outside backdrop */}
      <div className="flex-1" onClick={() => { cyberAudio.playClick(); onClose(); }} />

      {/* Slide-Over Translucent Drawer */}
      <div className="w-full max-w-lg h-full bg-[#0d0d0d] border-l border-[#232324] p-6 flex flex-col justify-between overflow-y-auto shadow-2xl relative animate-in slide-in-from-right duration-300">
        <div className="space-y-6">
          {/* Drawer Top Header */}
          <div className="flex items-center justify-between border-b border-[#232324] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2f2f2f] flex items-center justify-center text-amber-50">
                <ShieldWarningIcon size={16} weight="bold" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-100 tracking-tight">
                  {isAlert ? 'Dispatched Alert Trace' : 'Telemetry Log Inspection'}
                </h3>
                <span className="text-[11px] text-zinc-500 font-mono">ID: {item.id}</span>
              </div>
            </div>

            <button
              onClick={() => {
                cyberAudio.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg border border-[#2f2f2f] bg-[#212121] hover:bg-[#2f2f2f] text-zinc-400 hover:text-zinc-100 transition-colors tactile-btn"
            >
              <XIcon size={16} weight="bold" />
            </button>
          </div>

          {/* Service & Error Code Header Badges */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-[#171717] border border-[#232324] space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold">Origin Service</span>
              <div className="font-bold text-zinc-100 flex items-center gap-1.5">
                <HardDrivesIcon size={14} weight="bold" className="text-zinc-400" />
                <span>{item.serviceName}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#171717] border border-[#232324] space-y-1">
              <span className="text-[10px] text-zinc-500 uppercase font-semibold">HTTP Status Code</span>
              <div className="font-bold text-rose-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <span>ERR_{item.errorCode}</span>
              </div>
            </div>
          </div>

          {/* Log Message Box */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <FileTextIcon size={14} weight="bold" className="text-zinc-400" />
              Raw Message Payload
            </label>
            <div className="p-4 rounded-xl bg-[#171717] border border-[#232324] font-mono text-xs text-zinc-200 leading-relaxed break-words">
              {item.message}
            </div>
          </div>

          {/* Alert Specific Metadata */}
          {isAlert && (
            <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-900/80 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-amber-300 font-semibold uppercase flex items-center gap-1.5">
                  <StackIcon size={16} weight="bold" className="text-amber-500" />
                  Suppressed Duplicate Count:
                </span>
                <span className="text-zinc-100 font-bold text-sm">×{item.duplicateCount}</span>
              </div>

              <div className="flex items-center justify-between text-xs font-mono border-t border-amber-900/80 pt-2">
                <span className="text-zinc-400 flex items-center gap-1.5">
                  Levenshtein Similarity:
                  <InfoIconTooltip label="Similarity to the previously seen sibling incident, measured by Levenshtein edit distance. Higher = more likely a duplicate." />
                </span>
                <span className="text-zinc-100 font-bold">
                  {(() => {
                    const score = item.similarityScore;
                    const msgLen = Math.max(1, item.message.length);
                    const matchPct = score <= 1.0
                      ? score * 100
                      : Math.max(0, Math.min(100, (1 - score / msgLen) * 100));
                    return `${matchPct.toFixed(1)}% match (dist: ${score})`;
                  })()}
                </span>
              </div>
            </div>
          )}

          {/* Raw JSON Payload Explorer */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <CodeIcon size={14} weight="bold" className="text-zinc-400" />
              JSON Object Inspection
            </label>
            <pre className="p-4 rounded-xl bg-stone-900 border border-stone-800 font-mono text-[11px] text-amber-300 overflow-x-auto">
              {JSON.stringify(item, null, 2)}
            </pre>
          </div>
        </div>

        {/* Footer Timestamp */}
        <div className="pt-4 border-t border-[#232324] flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <div className="flex items-center gap-1.5">
            <ClockIcon size={14} weight="bold" className="text-zinc-500" />
            <span>Logged: {timeStr}</span>
          </div>
          <button
            onClick={() => {
              cyberAudio.playClick();
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl border border-[#2f2f2f] bg-[#212121] text-zinc-300 hover:text-zinc-100 hover:bg-[#2f2f2f] transition-colors tactile-btn"
          >
            Close Sheet
          </button>
        </div>
      </div>
    </div>
  );
}
