'use client';

import React, { useState } from 'react';
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  CaretDownIcon,
  CaretUpIcon,
  ClockIcon,
  HardDrivesIcon,
  PaperPlaneTiltIcon,
  CheckCircleIcon,
  XCircleIcon,
  GitDiffIcon,
  SpeakerSlashIcon,
  PlusIcon,
  FileCodeIcon,
  FileCsvIcon,
  CheckIcon,
  CopyIcon,
  CodeIcon,
  XIcon,
} from '@phosphor-icons/react';
import { CriticalAlert } from '@/lib/types';
import { CustomDropdown } from '@/components/CustomDropdown';
import { InfoIconTooltip } from '@/components/InfoIconTooltip';

interface AlertFeedProps {
  alerts: CriticalAlert[];
  theme?: 'dark' | 'light';
  onInjectDuplicate?: (alert: CriticalAlert) => void;
}

export function AlertFeed({ alerts, theme = 'dark', onInjectDuplicate }: AlertFeedProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [silencedIds, setSilencedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewWebhookAlert, setPreviewWebhookAlert] = useState<CriticalAlert | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  const isLight = theme === 'light';

  React.useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.errorCode.toString().includes(searchTerm);

    const matchesService = selectedService === 'ALL' || alert.serviceName === selectedService;

    return matchesSearch && matchesService;
  });

  const uniqueServices = Array.from(new Set(alerts.map((a) => a.serviceName)));

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const toggleSilence = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSilencedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleInjectDuplicate = (e: React.MouseEvent, alert: CriticalAlert) => {
    e.stopPropagation();
    if (onInjectDuplicate) {
      onInjectDuplicate(alert);
    }
  };

  const handleCopyAlert = (e: React.MouseEvent, alert: CriticalAlert) => {
    e.stopPropagation();
    navigator.clipboard.writeText(JSON.stringify(alert, null, 2));
    setCopiedId(alert.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadJSON = () => {
    const dataToExport = filteredAlerts.length > 0 ? filteredAlerts : alerts;
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alertops-dispatched-signals-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Neutralize CSV formula injection (=, +, -, @ prefixes) and escape quotes
  const csvSafe = (value: string | number | undefined): string => {
    const raw = String(value ?? '');
    const guarded = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return guarded.replace(/"/g, '""');
  };

  const handleDownloadCSV = () => {
    const dataToExport = filteredAlerts.length > 0 ? filteredAlerts : alerts;
    const headers = [
      'ID',
      'Timestamp',
      'ISO_Time',
      'Service',
      'Error_Code',
      'Message',
      'Suppressed_Count',
      'Similarity_Score',
      'Reason',
      'Discord_Status',
    ];
    const rows = dataToExport.map((a) => [
      csvSafe(a.id),
      a.timestamp,
      `"${new Date(a.timestamp).toISOString()}"`,
      `"${csvSafe(a.serviceName)}"`,
      a.errorCode,
      `"${csvSafe(a.message)}"`,
      a.duplicateCount + 1,
      a.similarityScore,
      `"${csvSafe(a.reason)}"`,
      `"${csvSafe(a.discordStatus)}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alertops-dispatched-signals-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cardStyle = isLight
    ? 'bg-slate-900/80 border-slate-700/50 text-slate-100 shadow-md'
    : 'glass-panel text-slate-100 shadow-xl';

  return (
    <div className={`border rounded-2xl p-4.5 flex flex-col h-[680px] font-sans transition-colors ${cardStyle}`}>
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-orange-400 font-mono font-bold text-xs">
            [DISPATCH.OUT]
          </div>
          <div>
            <h2 className="text-xs font-bold font-mono tracking-wider uppercase flex items-center gap-2">
              <span>Dispatched Actionable Signals</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-950/60 border border-orange-800/80 text-orange-300">
                {alerts.length} Forwarded
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 font-sans">
              Filtered, deduplicated incident alerts pushed to Discord &amp; Webhooks
            </p>
          </div>
        </div>

        {/* Filter Bar & Export Actions */}
        <div className="flex items-center flex-wrap gap-2 font-mono text-xs">
          {/* Service Selector */}
          <CustomDropdown
            options={[
              { value: 'ALL', label: `All Services (${uniqueServices.length})` },
              ...uniqueServices.map((svc) => ({ value: svc, label: svc })),
            ]}
            value={selectedService}
            onChange={setSelectedService}
            className="w-44"
          />

          {/* Search Input */}
          <div className="relative flex items-center">
            <MagnifyingGlassIcon size={14} weight="bold" className="absolute left-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search alerts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`text-[11px] rounded-xl pl-8 pr-3 py-1.5 border font-mono focus:outline-none w-32 sm:w-44 ${
                isLight
                  ? 'bg-black/50 border-white/10 text-slate-200 placeholder:text-slate-500'
                  : 'bg-black/50 border-white/10 text-slate-200 placeholder:text-slate-500'
              }`}
            />
          </div>

          {/* Export Actions */}
          <div className="flex items-center gap-1 border-l pl-2 border-white/10">
            <button
              onClick={handleDownloadJSON}
              className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold flex items-center gap-1 transition-colors tactile-btn ${
                isLight
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20'
                  : 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20'
              }`}
              title="Export feed to JSON"
            >
              <FileCodeIcon size={14} weight="bold" />
              <span>JSON</span>
            </button>
            <button
              onClick={handleDownloadCSV}
              className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-mono font-bold flex items-center gap-1 transition-colors tactile-btn ${
                isLight
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
              }`}
              title="Export feed to CSV"
            >
              <FileCsvIcon size={14} weight="bold" />
              <span>CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Actionable Alert Cards List */}
      <div className="flex-1 overflow-y-auto mt-3.5 space-y-2.5 pr-1 font-mono">
        {filteredAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-2">
            <FunnelIcon size={32} weight="bold" className="text-slate-600" />
            <p className="text-xs font-bold text-slate-400">No forwarded alerts in feed</p>
            <p className="text-[11px] max-w-xs text-slate-500 font-sans">
              Raw spam is being suppressed by the Levenshtein filter engine, or no alerts match your filter criteria.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isExpanded = expandedId === alert.id;
            const isSilenced = silencedIds[alert.id];
            const currentTime = now || alert.timestamp;
            const timeAgoSec = Math.max(1, Math.floor((currentTime - alert.timestamp) / 1000));
            const formattedTime = timeAgoSec < 60 ? `${timeAgoSec}s ago` : `${Math.floor(timeAgoSec / 60)}m ago`;

            const stringMatchPercent = Math.max(85, Math.min(99, 100 - alert.similarityScore * 2));

            return (
              <div
                key={alert.id}
                className={`rounded-xl border transition-all overflow-hidden ${
                  isSilenced
                    ? 'opacity-50 border-white/5 bg-black/40'
                    : isExpanded
                    ? 'border-white/20 bg-black/60 shadow-lg'
                    : 'border-white/10 bg-black/30 hover:border-white/20 hover:bg-black/50'
                }`}
              >
                {/* Alert Row */}
                <div
                  onClick={() => toggleExpand(alert.id)}
                  className="p-3.5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-2.5 select-none"
                >
                  <div className="flex items-start md:items-center gap-2.5 flex-1 min-w-0">
                    {/* Error Code Tag */}
                    <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border bg-rose-950/80 border-rose-800 text-rose-300 flex items-center gap-1">
                      <span className="text-[10px] leading-none">▲</span>
                      ERR_{alert.errorCode}
                    </span>

                    {/* Service Name Badge */}
                    <span className="shrink-0 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border bg-blue-500/10 border-blue-500/20 text-blue-400 flex items-center gap-1">
                      <HardDrivesIcon size={14} weight="bold" className="text-blue-400/70" />
                      {alert.serviceName}
                    </span>

                    {/* Message Payload */}
                    <span className="text-xs font-medium text-slate-200 truncate min-w-0 font-sans">
                      {alert.message}
                    </span>
                  </div>

                  {/* Right Metadata Badges */}
                  <div className="flex items-center gap-2 text-[11px] shrink-0">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold border bg-white/5 border-white/10 text-[#64748B]">
                      ×{alert.duplicateCount + 1} SUPPRESSED (duplicate)
                    </span>

                    <span className="text-slate-400 text-[10px] font-mono flex items-center gap-1">
                      <ClockIcon size={14} weight="bold" />
                      {formattedTime}
                    </span>

                    <button className="text-slate-400 hover:text-slate-200 p-1">
                      {isExpanded ? <CaretUpIcon size={16} weight="bold" /> : <CaretDownIcon size={16} weight="bold" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Detail Panel */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2.5 border-t border-white/10 bg-black/40 text-xs space-y-3 font-mono">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 p-3 rounded-xl border border-white/10 bg-black/40">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">
                          Filter Decision
                        </span>
                        <p className="text-[11px] font-bold mt-0.5 text-emerald-400 flex items-center gap-1">
                          <CheckCircleIcon size={14} weight="bold" />
                          {alert.reason}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">
                          Levenshtein Distance
                        </span>
                        <p className="text-[11px] font-bold mt-0.5 text-amber-400 flex items-center gap-1">
                          <GitDiffIcon size={14} weight="bold" />
                          {alert.similarityScore} chars ({stringMatchPercent}% match)
                          <InfoIconTooltip label="Number of character edits needed to turn the previously seen incident message into this one. Lower = more similar = stronger duplicate signal." />
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">
                          Dispatch Status
                        </span>
                        <div className="flex items-center gap-1 mt-0.5 text-[11px]">
                          {alert.discordStatus === 'sent' ? (
                            <span className="flex items-center gap-1 font-bold text-emerald-400">
                              <CheckCircleIcon size={14} weight="bold" /> Discord Webhook Dispatched
                            </span>
                          ) : alert.discordStatus === 'failed' ? (
                            <span className="flex items-center gap-1 font-bold text-rose-400">
                              <XCircleIcon size={14} weight="bold" /> Webhook Failed
                            </span>
                          ) : (
                            <span className="text-slate-400 flex items-center gap-1 font-bold">
                              <PaperPlaneTiltIcon size={14} weight="bold" className="text-blue-400" /> Local Telemetry
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Comparison Box */}
                    <div className="p-3 rounded-xl border border-white/10 bg-black/40 space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 uppercase font-bold">
                        <span>String Match Payload Difference</span>
                        <span className="text-emerald-400 font-bold">{stringMatchPercent}% Match</span>
                      </div>

                      <div className="space-y-1.5 text-[11px]">
                        <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                          <span className="text-[10px] font-bold text-amber-400 mr-2 uppercase">PRIMARY INCIDENT:</span>
                          <span className="text-slate-200">{alert.message}</span>
                        </div>

                        {alert.lastSeenMessage && alert.lastSeenMessage !== alert.message && (
                          <div className="p-2.5 rounded-lg bg-black/50 border border-white/10">
                            <span className="text-[10px] font-bold text-blue-400 mr-2 uppercase">SUPPRESSED VARIATION:</span>
                            <span className="text-slate-300">{alert.lastSeenMessage}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-1 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => toggleSilence(e, alert.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-colors flex items-center gap-1.5 font-bold tactile-btn ${
                            isSilenced
                              ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800'
                              : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <SpeakerSlashIcon size={14} weight="bold" />
                          <span>{isSilenced ? 'Unsilence' : 'Silence 1h'}</span>
                        </button>

                        <button
                          onClick={(e) => handleInjectDuplicate(e, alert)}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 transition-colors flex items-center gap-1.5 tactile-btn"
                          title="Simulate duplicate log payload"
                        >
                          <PlusIcon size={14} weight="bold" className="text-blue-400" />
                          <span>Test Suppress (+1 Duplicate)</span>
                        </button>

                        <button
                          onClick={() => setPreviewWebhookAlert(alert)}
                          className="px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors flex items-center gap-1.5 tactile-btn"
                        >
                          <CodeIcon size={14} weight="bold" className="text-indigo-400" />
                          <span>Discord Webhook Payload</span>
                        </button>

                        <button
                          onClick={(e) => handleCopyAlert(e, alert)}
                          className="p-1.5 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors tactile-btn"
                          title="Copy alert JSON payload"
                        >
                          {copiedId === alert.id ? <CheckIcon size={14} weight="bold" className="text-emerald-400" /> : <CopyIcon size={14} weight="bold" />}
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono">
                        ID: {alert.id.substring(0, 12)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Discord Payload Preview Drawer */}
      {previewWebhookAlert && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`border rounded-2xl max-w-lg w-full p-5 space-y-4 font-mono ${cardStyle}`}>
            <div className="flex items-center justify-between pb-3 border-b border-[#1e2333]">
              <div className="flex items-center gap-2">
                <CodeIcon size={16} weight="bold" className="text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wide">
                  Discord Webhook Payload Visualizer
                </h3>
              </div>
              <button
                onClick={() => setPreviewWebhookAlert(null)}
                className="text-slate-400 hover:text-white"
              >
                <XIcon size={16} weight="bold" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#2f3136] text-[#dcddde] space-y-2 text-xs font-sans border border-[#202225]">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">AlertOps Bot</span>
                <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#5865f2] text-white font-mono uppercase font-bold">
                  BOT
                </span>
                <span className="text-[10px] text-[#a3a6aa]">Today at {new Date(previewWebhookAlert.timestamp).toLocaleTimeString()}</span>
              </div>

              {/* Embed Box */}
              <div className="p-3.5 rounded-lg bg-[#2b2d31] border border-[#f43f5e]/30 shadow-xs relative overflow-hidden space-y-2 text-xs">
                <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#f43f5e]" />
                <span className="font-bold text-white block font-mono pl-2">
                  🚨 [{previewWebhookAlert.serviceName}] ERR_{previewWebhookAlert.errorCode} Critical Alert
                </span>
                <p className="text-slate-300 text-xs">
                  {previewWebhookAlert.message}
                </p>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-2 border-t border-[#3f4147]">
                  <div>
                    <span className="text-[#a3a6aa] block">Suppressed Duplicates</span>
                    <span className="font-bold text-emerald-400">×{previewWebhookAlert.duplicateCount + 1} Suppressed</span>
                  </div>
                  <div>
                    <span className="text-[#a3a6aa] block">Levenshtein Filter</span>
                    <span className="font-bold text-amber-400">{previewWebhookAlert.reason}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setPreviewWebhookAlert(null)}
                className="px-4 py-2 rounded-xl bg-[#121520] border border-[#1e2333] text-xs font-bold hover:bg-[#1a1e2e]"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
