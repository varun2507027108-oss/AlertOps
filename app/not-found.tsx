import React from 'react';
import Link from 'next/link';
import { WarningCircleIcon, HouseIcon } from '@phosphor-icons/react/ssr';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080A09] text-zinc-100 flex flex-col items-center justify-center p-6 font-sans select-none">
      <div className="glass-panel p-8 rounded-xl max-w-md w-full text-center space-y-4 border border-white/10 shadow-2xl">
        <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center mx-auto">
          <WarningCircleIcon size={28} weight="bold" />
        </div>
        
        <div>
          <h1 className="text-2xl font-bold text-white font-mono">404 - Page Not Found</h1>
          <p className="text-xs text-[#D1D1D6] font-mono mt-1">
            The requested telemetry endpoint or route does not exist.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#84CC16] text-[#080A09] font-mono font-bold text-xs hover:bg-[#84CC16]/90 transition-all shadow-[0_0_12px_rgba(132,204,22,0.3)]"
        >
          <HouseIcon size={18} weight="bold" />
          Return to Alert Ops Dashboard
        </Link>
      </div>
    </div>
  );
}
