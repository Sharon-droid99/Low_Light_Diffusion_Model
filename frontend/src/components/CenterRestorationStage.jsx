import React, { useState } from 'react';
import {
  Upload,
  Sliders,
  Cpu,
  Target,
  Hash,
  RotateCw,
  Play,
  RefreshCw,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Activity,
  Check,
  ClipboardPaste,
} from 'lucide-react';
import ImageSlider from './ImageSlider';
import InferenceScanner from './InferenceScanner';

export default function CenterRestorationStage({
  uploadedFile,
  originalImageUrl,
  enhancedImageUrl,
  telemetry,
  isRestoring,
  restoreError,
  onFileUpload,
  onImageSelect,
  onRestore,
  onShowBenchmark,
  mode,
  setMode,
  sampler,
  setSampler,
  tau,
  setTau,
  seed,
  setSeed,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [pasteNotice, setPasteNotice] = useState(null);

  const randomizeSeed = () => {
    setSeed(Math.floor(Math.random() * 9999));
  };

  const handlePasteClipboard = async () => {
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const imgType = item.types.find((t) => t.startsWith('image/'));
          if (imgType) {
            const blob = await item.getType(imgType);
            const file = new File(
              [blob],
              `clipboard_${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.png`,
              { type: imgType }
            );
            if (onImageSelect) onImageSelect(file);
            setPasteNotice('Pasted successfully!');
            setTimeout(() => setPasteNotice(null), 2500);
            return;
          }
        }
        setPasteNotice('No image in clipboard. Copy an image first!');
        setTimeout(() => setPasteNotice(null), 3000);
      } else {
        setPasteNotice('Press Ctrl+V to paste your image');
        setTimeout(() => setPasteNotice(null), 3000);
      }
    } catch (err) {
      console.warn('Clipboard read error:', err);
      setPasteNotice('Press Ctrl+V on your keyboard to paste');
      setTimeout(() => setPasteNotice(null), 3000);
    }
  };

  const isAdaptive = mode === 'Proposed Adaptive';
  const isRefined = telemetry?.refined;

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center py-2 lg:py-4">
      {/* LEFT COLUMN: Krea-Style Editorial Hero & Controls Card */}
      <div className="lg:col-span-5 flex flex-col justify-center">
        {/* Brand Headline (LuxAdapt Studio) with Discreet Benchmark Option in a Single Line */}
        <div className="flex items-center justify-between gap-2 mb-3 w-full">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-white shadow-xs flex-shrink-0">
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
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-none whitespace-nowrap">
              LuxAdapt <span className="text-zinc-400 font-light">Studio</span>
            </h1>
          </div>

          {/* Discreet Benchmark Button for when teacher asks */}
          {onShowBenchmark && (
            <button
              type="button"
              onClick={onShowBenchmark}
              className="text-[11px] text-zinc-400 hover:text-white px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all flex items-center gap-1.5 font-medium flex-shrink-0"
              title="View Model Benchmark & Evaluation"
            >
              <BarChart3 className="w-3 h-3 text-zinc-400" />
              <span>Benchmark</span>
            </button>
          )}
        </div>

        {/* Crisp Subtitle */}
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-5 max-w-lg">
          Uncertainty-guided adaptive diffusion for low-light restoration. Restores natural illumination, suppresses noise, and reveals fine details in real time.
        </p>

        {/* Error Notice */}
        {restoreError && (
          <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{restoreError}</span>
          </div>
        )}

        {/* Krea-Style Elevated Control Card */}
        <div className="bg-[#121215] border border-white/10 rounded-3xl p-5 shadow-2xl space-y-4">
          {/* Prominent Upload / Paste / Drop Pill Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file && file.type.startsWith('image/')) {
                if (onImageSelect) onImageSelect(file);
              }
            }}
            className={`flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl border border-dashed transition-all ${
              isDragging
                ? 'border-white bg-white/10 scale-[1.01]'
                : 'border-white/15 bg-white/[0.02] hover:bg-white/[0.04]'
            }`}
          >
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <label className="cursor-pointer px-5 py-2 rounded-full bg-white text-zinc-950 font-bold text-xs hover:bg-zinc-200 transition-all flex items-center gap-1.5 shadow-lg active:scale-95">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadedFile ? 'Change Image' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && onImageSelect) onImageSelect(file);
                    else if (onFileUpload) onFileUpload(e);
                  }}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handlePasteClipboard}
                className="px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/15 text-white font-semibold text-xs border border-white/15 transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
                title="Paste image directly from clipboard (or press Ctrl+V)"
              >
                <ClipboardPaste className="w-3.5 h-3.5 text-zinc-300" />
                <span>Paste</span>
              </button>
            </div>

            <div className="flex flex-col items-center text-center mt-2.5 space-y-0.5">
              {uploadedFile && (
                <span className="text-xs text-zinc-300 font-semibold truncate max-w-[280px]">
                  {uploadedFile.name}
                </span>
              )}
              {pasteNotice ? (
                <span className="text-[11px] text-amber-300 font-medium animate-pulse">
                  {pasteNotice}
                </span>
              ) : (
                <span className="text-[11px] text-zinc-500 font-medium">
                  Ctrl+V to paste &bull; Drag & drop &bull; or Browse
                </span>
              )}
            </div>
          </div>

          {/* Compact Settings Options with Small Icons */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Mode */}
            <div className="bg-[#18181c] p-2 rounded-xl border border-white/5 space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Sliders className="w-3 h-3 text-zinc-400" />
                Mode
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-zinc-200 focus:outline-none cursor-pointer"
              >
                <option value="Proposed Adaptive" className="bg-[#18181c]">Adaptive</option>
                <option value="Fixed Few-Step (5)" className="bg-[#18181c]">Fixed 5-Step</option>
                <option value="Fixed Multi-Step (20)" className="bg-[#18181c]">Fixed 20-Step</option>
              </select>
            </div>

            {/* Sampler */}
            <div className="bg-[#18181c] p-2 rounded-xl border border-white/5 space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Cpu className="w-3 h-3 text-zinc-400" />
                Sampler
              </label>
              <div className="grid grid-cols-2 gap-1">
                {['DDIM', 'DPM-Solver++'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSampler(s)}
                    className={`py-1 rounded-md text-[10px] font-semibold transition-all ${
                      sampler === s
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-400 hover:text-white bg-white/5'
                    }`}
                  >
                    {s === 'DPM-Solver++' ? 'DPM++' : s}
                  </button>
                ))}
              </div>
            </div>

            {/* Sensitivity / Tau */}
            <div className="bg-[#18181c] p-2 rounded-xl border border-white/5 space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                  <Target className="w-3 h-3 text-zinc-400" />
                  Sensitivity (&tau;)
                </label>
                <span className="text-[10px] text-zinc-400 font-semibold">
                  {Number(tau).toFixed(6).slice(-2)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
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
                    className={`py-1 rounded-md text-[10px] font-medium transition-all ${
                      Math.abs(tau - p.val) < 0.0000001
                        ? 'bg-white text-zinc-950 font-bold'
                        : 'text-zinc-400 hover:text-white bg-white/5'
                    } disabled:opacity-30`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Seed */}
            <div className="bg-[#18181c] p-2 rounded-xl border border-white/5 space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Hash className="w-3 h-3 text-zinc-400" />
                Seed
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={seed}
                  min="0"
                  max="99999"
                  onChange={(e) => setSeed(parseInt(e.target.value) || 0)}
                  className="w-full bg-white/5 px-2 py-0.5 rounded text-xs text-zinc-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={randomizeSeed}
                  title="Shuffle Seed"
                  className="p-1 rounded bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={onRestore}
            disabled={!uploadedFile || isRestoring}
            className="w-full py-3 rounded-full bg-white text-zinc-950 font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-xl"
          >
            {isRestoring ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
                <span>Restoring Photo...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-zinc-950" />
                <span>Enhance Low-Light Photo</span>
              </>
            )}
          </button>

          {/* Telemetry Strip (When Result is Available) */}
          {telemetry && (
            <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-white/10 text-center">
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <div className="text-[9px] text-zinc-500 uppercase font-bold">Decision</div>
                <div className="text-xs font-bold text-white mt-0.5 truncate">
                  {isRefined ? 'Refined' : isAdaptive ? 'Early Stop' : 'Fixed'}
                </div>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <div className="text-[9px] text-zinc-500 uppercase font-bold">Uncertainty</div>
                <div className="text-xs font-bold text-white mt-0.5">
                  {telemetry.uncertainty !== null && telemetry.uncertainty !== undefined
                    ? telemetry.uncertainty.toFixed(6)
                    : 'N/A'}
                </div>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <div className="text-[9px] text-zinc-500 uppercase font-bold">Steps</div>
                <div className="text-xs font-bold text-white mt-0.5">
                  {telemetry.steps}
                </div>
              </div>
              <div className="bg-white/5 p-2 rounded-xl border border-white/5">
                <div className="text-[9px] text-zinc-500 uppercase font-bold">Speed</div>
                <div className="text-xs font-bold text-emerald-400 mt-0.5">
                  {telemetry.latency_ms} ms
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Krea-Style Interactive Before/After Viewport */}
      <div className="lg:col-span-7 relative h-[calc(100vh-100px)] min-h-[460px] max-h-[660px]">
        {isRestoring && (
          <InferenceScanner mode={mode} sampler={sampler} />
        )}
        <ImageSlider
          originalImage={originalImageUrl}
          enhancedImage={enhancedImageUrl}
          metadata={telemetry}
        />
      </div>
    </div>
  );
}
