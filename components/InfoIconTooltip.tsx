'use client';

import React, { useState } from 'react';
import { Info } from 'lucide-react';

interface InfoIconTooltipProps {
  label: string;
  className?: string;
}

/**
 * Plain-language explanation pattern per DESIGN.md "No Bare Unexplained Numbers" rule.
 * Renders a 14px slate info icon revealing a glass popover on hover/focus.
 */
export function InfoIconTooltip({ label, className = '' }: InfoIconTooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={`relative inline-flex items-center ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <Info
        aria-label="More info"
        className="w-3.5 h-3.5 text-[#94A3B8] cursor-help shrink-0"
      />
      {open && (
        <span
          role="tooltip"
          className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 z-50 w-60 px-3 py-2 rounded-lg glass-panel border border-white/10 text-[11px] leading-snug text-[#E2E8F0] font-sans font-normal normal-case tracking-normal shadow-xl pointer-events-none"
        >
          {label}
        </span>
      )}
    </span>
  );
}

export default InfoIconTooltip;