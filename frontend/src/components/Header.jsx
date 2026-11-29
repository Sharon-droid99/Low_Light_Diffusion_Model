import React from 'react';
import { BarChart3, ArrowLeft } from 'lucide-react';

export default function Header({ activeTab, setActiveTab }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-white shadow-xs">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="14.31" y1="8" x2="20.05" y2="17.94" />
              <line x1="9.69" y1="8" x2="21.17" y2="8" />
              <line x1="7.38" y1="12" x2="13.12" y2="2.06" />
              <line x1="9.69" y1="16" x2="3.95" y2="6.06" />
              <line x1="14.31" y1="16" x2="2.83" y2="16" />
              <line x1="16.62" y1="12" x2="10.88" y2="21.94" />
            </svg>
          </div>
          <span className="font-bold text-base tracking-tight text-white">
            LuxAdapt
          </span>
        </div>

        {/* Small discreet Benchmark button on the right (clickable for evaluation) */}
        <div>
          {activeTab === 'restore' ? (
            <button
              type="button"
              onClick={() => setActiveTab('results')}
              className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all flex items-center gap-1.5 font-medium"
              title="View Model Benchmark & Evaluation"
            >
              <BarChart3 className="w-3.5 h-3.5 text-zinc-400" />
              <span>Benchmark Results</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveTab('restore')}
              className="text-xs text-zinc-300 hover:text-white px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/15 border border-white/15 transition-all flex items-center gap-1.5 font-medium"
              title="Return to Restoration Studio"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Studio</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
