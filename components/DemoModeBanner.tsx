'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { SparklesIcon, XMarkIcon } from '@heroicons/react/24/solid';
import { BackendMode, getBackendMode, subscribeBackendMode } from '@/lib/api';

interface DemoModeBannerProps {
  theme?: 'light' | 'dark';
  className?: string;
}

export default function DemoModeBanner({ theme = 'light', className = '' }: DemoModeBannerProps) {
  const [mode, setMode] = useState<BackendMode>(() => getBackendMode());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return subscribeBackendMode(setMode);
  }, []);

  if (mode !== 'demo' || dismissed) {
    return null;
  }

  const isDark = theme === 'dark';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs backdrop-blur-sm ${
        isDark
          ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
          : 'border-amber-500/40 bg-amber-50 text-amber-950'
      } ${className}`}
      role="status"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg ${
            isDark ? 'bg-amber-500/20 text-amber-300' : 'bg-amber-500/20 text-amber-700'
          }`}
        >
          <SparklesIcon className="h-3.5 w-3.5" />
        </span>
        <p className="leading-snug">
          <span className="font-bold">Demo Mode</span>
          <span className="mx-1.5 opacity-60">•</span>
          <span>Backend not connected — showing preloaded sample subjects and local browser storage.</span>
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <Link
          href="/admin"
          className="rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 transition hover:bg-amber-400"
        >
          Open Admin Studio
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss demo mode notice"
          className="rounded-lg p-1 opacity-70 transition hover:bg-amber-500/20 hover:opacity-100 cursor-pointer"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
