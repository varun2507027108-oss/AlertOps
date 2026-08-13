'use client';

import React, { useState } from 'react';
import { TerminalIcon, XIcon, PaperPlaneTiltIcon } from '@phosphor-icons/react';
import { CustomDropdown, DropdownOption } from '@/components/CustomDropdown';

interface LogInjectorModalProps {
  isOpen: boolean;
  theme?: 'dark' | 'light';
  onClose: () => void;
  onInject: (log: { serviceName: string; errorCode: number; message: string }) => void;
}

const SERVICE_OPTIONS: DropdownOption[] = [
  { value: 'auth-service', label: 'auth-service', badge: 'AUTH' },
  { value: 'payment-api', label: 'payment-api', badge: 'PAY' },
  { value: 'db-cluster-primary', label: 'db-cluster-primary', badge: 'DB' },
  { value: 'notification-worker', label: 'notification-worker', badge: 'QUEUE' },
  { value: 'user-ingress', label: 'user-ingress', badge: 'HTTP' },
  { value: 'redis-cache-fleet', label: 'redis-cache-fleet', badge: 'CACHE' },
];

export function LogInjectorModal({ isOpen, theme = 'dark', onClose, onInject }: LogInjectorModalProps) {
  const [serviceName, setServiceName] = useState('auth-service');
  const [errorCode, setErrorCode] = useState(500);
  const [message, setMessage] = useState('Database connection timeout during auth check');

  if (!isOpen) return null;

  const isLight = theme === 'light';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message) return;
    onInject({
      serviceName,
      errorCode: Number(errorCode),
      message,
    });
    onClose();
  };

  const modalStyle = isLight
    ? 'bg-slate-900/90 border-emerald-500/20 text-slate-100 shadow-xl backdrop-blur-xl'
    : 'glass-panel text-slate-100 shadow-2xl border-white/10';

  const headerStyle = isLight
    ? 'bg-slate-950/50 border-white/10'
    : 'bg-black/40 border-white/10';

  const inputStyle = 'bg-black/50 text-slate-100 border-white/10 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-sans animate-in fade-in duration-150">
      <div className={`border rounded-2xl max-w-md w-full overflow-hidden ${modalStyle}`}>
        {/* Header */}
        <div className={`p-4.5 border-b flex items-center justify-between ${headerStyle}`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <TerminalIcon size={16} weight="bold" />
            </div>
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-200">
              Manual Telemetry Ingest
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 text-slate-400 hover:text-slate-100 transition-colors tactile-btn"
          >
            <XIcon size={16} weight="bold" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs font-mono">
          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300 text-[11px] uppercase tracking-wider">
              Target Microservice
            </label>
            <CustomDropdown
              options={SERVICE_OPTIONS}
              value={serviceName}
              onChange={setServiceName}
            />
          </div>

          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300 text-[11px] uppercase tracking-wider">
              HTTP Error Code
            </label>
            <input
              type="number"
              value={errorCode}
              onChange={(e) => setErrorCode(Number(e.target.value))}
              className={`w-full rounded-xl p-2.5 font-mono text-xs focus:outline-none border ${inputStyle}`}
            />
          </div>

          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300 text-[11px] uppercase tracking-wider">
              Log Error Payload
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Database connection timeout"
              className={`w-full rounded-xl p-2.5 font-mono text-xs focus:outline-none border ${inputStyle}`}
            />
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2.5 font-sans">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 text-xs font-semibold transition-colors tactile-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4.5 py-2 rounded-xl text-xs font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/40 shadow-[0_0_12px_rgba(59,130,246,0.3)] transition-all flex items-center gap-2 tactile-btn"
            >
              <PaperPlaneTiltIcon size={14} weight="bold" />
              <span>Inject Log Payload</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

