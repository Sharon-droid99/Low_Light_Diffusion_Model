import React, { useState } from 'react';
import {
  Upload,
  Image as ImageIcon,
  Sliders,
  Cpu,
  Target,
  Hash,
  RotateCw,
  Play,
  RefreshCw,
  Settings2,
} from 'lucide-react';

export default function TopControlsBar({
  uploadedFile,
  onFileUpload,
  mode,
  setMode,
  sampler,
  setSampler,
  tau,
  setTau,
  seed,
  setSeed,
  onSelectSample,
  onRestore,
  isRestoring,
}) {
  const [showSettingsPopover, setShowSettingsPopover] = useState(false);

  const randomizeSeed = () => {
    setSeed(Math.floor(Math.random() * 9999));
  };

  return (
    <div className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-xs mb-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left Section: File Upload & Quick Samples */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Upload Button */}
          <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100/80 border border-blue-200 text-xs font-semibold text-blue-700 flex items-center gap-1.5 transition-all shadow-2xs">
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>{uploadedFile ? 'Change Photo' : 'Upload Photo'}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={onFileUpload}
              className="hidden"
            />
          </label>

          {uploadedFile && (
            <span className="text-xs font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 truncate max-w-[150px]">
              {uploadedFile.name}
            </span>
          )}

          {/* Quick Samples Picker */}
          <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200">
            <span className="text-[11px] font-medium text-slate-500 hidden md:inline">Samples:</span>
            <button
              type="button"
              onClick={() => onSelectSample('/samples/sample_1.png', 'sample_00690.png')}
              className="px-2 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium flex items-center gap-1 transition-colors"
              title="Load Dark Room #690"
            >
              <ImageIcon className="w-3 h-3 text-blue-600" />
              <span>Room #690</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectSample('/samples/sample_2.png', 'sample_00691.png')}
              className="px-2 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium flex items-center gap-1 transition-colors"
              title="Load Corridor #691"
            >
              <ImageIcon className="w-3 h-3 text-blue-600" />
              <span>Corridor #691</span>
            </button>
          </div>
        </div>

        {/* Center / Options Section: Displayed with small icons without taking much space */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
            <Sliders className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="Proposed Adaptive">Proposed Adaptive</option>
              <option value="Fixed Few-Step (5)">Fixed Few-Step (5)</option>
              <option value="Fixed Multi-Step (20)">Fixed Multi-Step (20)</option>
            </select>
          </div>

          {/* Sampler Selector (Compact toggle with small icon) */}
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
            <Cpu className="w-3.5 h-3.5 text-slate-500 ml-1" />
            {['DDIM', 'DPM-Solver++'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSampler(s)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all ${
                  sampler === s
                    ? 'bg-blue-600 text-white shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s === 'DPM-Solver++' ? 'DPM++' : s}
              </button>
            ))}
          </div>

          {/* Uncertainty Threshold (tau) with small icon */}
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-200">
            <Target className="w-3.5 h-3.5 text-slate-500 ml-1" title="Uncertainty Threshold" />
            <span className="text-[11px] font-medium text-slate-600 mr-1 hidden lg:inline">
              &tau;:{Number(tau).toFixed(6).slice(-2)}
            </span>
            {[
              { label: '30%', val: 0.000014 },
              { label: '50%', val: 0.000015 },
              { label: '70%', val: 0.000016 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={mode !== 'Proposed Adaptive'}
                onClick={() => setTau(p.val)}
                className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-all ${
                  Math.abs(tau - p.val) < 0.0000001
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                } disabled:opacity-30 disabled:cursor-not-allowed`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Seed with small icon */}
          <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
            <Hash className="w-3 h-3 text-slate-500" />
            <input
              type="number"
              value={seed}
              min="0"
              max="99999"
              onChange={(e) => setSeed(parseInt(e.target.value) || 0)}
              className="w-12 bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
              title="Random Seed"
            />
            <button
              type="button"
              onClick={randomizeSeed}
              title="Shuffle Seed"
              className="text-slate-400 hover:text-blue-600 transition-colors p-0.5"
            >
              <RotateCw className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Section: Primary Action Button (Clean, Professional, No Sparkles) */}
        <div>
          <button
            type="button"
            onClick={onRestore}
            disabled={!uploadedFile || isRestoring}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isRestoring ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Restoring...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current text-white" />
                <span>Run Restoration</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
