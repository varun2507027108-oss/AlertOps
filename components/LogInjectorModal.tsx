'use client';

import React, { useState } from 'react';
import { Terminal, X, Send } from 'lucide-react';

interface LogInjectorModalProps {
  isOpen: boolean;
  theme?: 'dark' | 'light';
  onClose: () => void;
  onInject: (log: { serviceName: string; errorCode: number; message: string }) => void;
}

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

  const inputStyle = isLight
    ? 'bg-black/50 text-slate-100 border-white/10 focus:border-blue-500/50'
    : 'bg-black/50 text-slate-100 border-white/10 focus:border-blue-500/50';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-sans animate-in fade-in duration-150">
      <div className={`border rounded-2xl max-w-md w-full overflow-hidden ${modalStyle}`}>
        {/* Header */}
        <div className={`p-4.5 border-b flex items-center justify-between ${headerStyle}`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Terminal className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-200">
              Manual Telemetry Ingest
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl border border-transparent hover:border-white/10 hover:bg-white/5 text-slate-400 hover:text-slate-100 transition-colors tactile-btn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs font-mono">
          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300">Target Microservice</label>
            <select
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className={`w-full rounded-xl p-2.5 font-mono text-xs focus:outline-none border ${inputStyle}`}
            >
              <option value="auth-service">auth-service</option>
              <option value="payment-api">payment-api</option>
              <option value="db-cluster-primary">db-cluster-primary</option>
              <option value="notification-worker">notification-worker</option>
              <option value="user-ingress">user-ingress</option>
              <option value="redis-cache-fleet">redis-cache-fleet</option>
            </select>
          </div>

          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300">HTTP Error Code</label>
            <input
              type="number"
              value={errorCode}
              onChange={(e) => setErrorCode(Number(e.target.value))}
              className={`w-full rounded-xl p-2.5 font-mono text-xs focus:outline-none border ${inputStyle}`}
            />
          </div>

          <div>
            <label className="block font-bold mb-1.5 font-sans text-slate-300">Log Error Payload</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Database connection timeout"
              className={`w-full rounded-xl p-2.5 font-mono text-xs focus:outline-none border ${inputStyle}`}
            />
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2 font-sans">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 text-xs font-semibold transition-colors tactile-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-blue-600/90 hover:bg-blue-500 text-white border border-blue-400/40 shadow-sm transition-colors flex items-center gap-1.5 tactile-btn"
            >
              <Send className="w-3.5 h-3.5" />
              Inject Log Payload
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
