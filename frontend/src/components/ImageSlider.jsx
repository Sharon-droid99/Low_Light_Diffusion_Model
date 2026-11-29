import React, { useState, useRef, useCallback } from 'react';
import { Download, Columns, SplitSquareVertical, Copy, Check } from 'lucide-react';

export default function ImageSlider({ originalImage, enhancedImage, metadata }) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('slider'); // 'slider' | 'side-by-side'
  const containerRef = useRef(null);

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPosition(percentage);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !e.touches[0]) return;
    handleMove(e.touches[0].clientX);
  };

  const handleDownload = () => {
    if (!enhancedImage) return;
    const link = document.createElement('a');
    link.href = enhancedImage;
    link.download = 'luxadapt_enhanced_output.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    const targetImage = enhancedImage || originalImage;
    if (!targetImage) return;
    try {
      const res = await fetch(targetImage);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.warn('Clipboard copy error:', e);
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Top Controls Overlay / Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <div className="flex items-center gap-2">
          {metadata && (
            <span className="text-[11px] font-medium text-zinc-400 bg-white/[0.06] px-2.5 py-1 rounded-full border border-white/10">
              {metadata.orig_width} &times; {metadata.orig_height} px
            </span>
          )}
          {metadata?.latency_ms && (
            <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              {metadata.steps} steps &bull; {metadata.latency_ms} ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#141417] p-0.5 rounded-full border border-white/10">
            <button
              onClick={() => setViewMode('slider')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${viewMode === 'slider'
                ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-white'
                }`}
              title="Split Comparison"
            >
              <SplitSquareVertical className="w-3.5 h-3.5" />
              <span>Split</span>
            </button>
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1 ${viewMode === 'side-by-side'
                ? 'bg-white text-zinc-950 font-semibold shadow-xs'
                : 'text-zinc-400 hover:text-white'
                }`}
              title="Side-by-Side"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Side-by-Side</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            disabled={!originalImage}
            className="px-3.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/15 text-white font-semibold text-xs flex items-center gap-1.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed border border-white/10 shadow-xs"
            title="Copy image to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-300" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            disabled={!enhancedImage}
            className="px-3.5 py-1.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-xs flex items-center gap-1.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Main Image View Area - Krea Style 3xl Rounded Card */}
      <div className="relative flex-1 w-full min-h-[460px] max-h-[calc(100vh-140px)] rounded-3xl overflow-hidden border border-white/10 bg-[#121215] shadow-2xl flex items-center justify-center">
        {!originalImage ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-zinc-500 h-full select-none">
            <div className="w-16 h-16 rounded-3xl bg-white/[0.04] border border-white/10 flex items-center justify-center mb-4 text-zinc-400">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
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
            <p className="text-base font-semibold text-zinc-200 mb-1">Awaiting Low-Light Image</p>
            <p className="text-xs text-zinc-500 max-w-xs">Upload any dark photograph on the left to preview and restore it.</p>
          </div>
        ) : viewMode === 'slider' ? (
          /* Split Slider View */
          <div
            ref={containerRef}
            onClick={(e) => handleMove(e.clientX)}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUp}
            className="relative w-full h-full select-none cursor-ew-resize bg-[#09090b] flex items-center justify-center overflow-hidden"
          >
            {/* Background: Enhanced Output (After - visible on the right side) */}
            <img
              src={enhancedImage || originalImage}
              alt="Enhanced Output"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
            />

            {/* Krea Style "After" Pill (Top Right) */}
            <span className="absolute top-4 right-4 px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-xs text-white border border-white/10 pointer-events-none z-10 font-semibold shadow-md">
              After
            </span>

            {/* Foreground: Original Low-Light (Before - visible on the left side) clipped by sliderPosition */}
            <img
              src={originalImage}
              alt="Original Low-Light"
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{
                clipPath: `polygon(0% 0%, ${sliderPosition}% 0%, ${sliderPosition}% 100%, 0% 100%)`,
                WebkitClipPath: `polygon(0% 0%, ${sliderPosition}% 0%, ${sliderPosition}% 100%, 0% 100%)`,
              }}
            />

            {/* Krea Style "Before" Pill (Top Left) */}
            <span className="absolute top-4 left-4 px-3.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-xs text-white border border-white/10 pointer-events-none z-10 font-semibold shadow-md">
              Before
            </span>

            {/* Vertical White Divider Line with Circular Slider Handle */}
            <div
              className="absolute top-0 bottom-0 w-[1.5px] bg-white z-20 cursor-ew-resize shadow-[0_0_10px_rgba(255,255,255,0.7)]"
              style={{ left: `${sliderPosition}%` }}
              onMouseDown={handleMouseDown}
              onTouchStart={handleMouseDown}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow-2xl cursor-ew-resize active:scale-95 transition-transform border border-zinc-200">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m9 18-6-6 6-6" />
                  <path d="m15 6 6 6-6 6" />
                </svg>
              </div>
            </div>
          </div>
        ) : (
          /* Side-by-Side View */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full h-full p-2 bg-[#09090b]">
            <div className="relative h-full rounded-2xl overflow-hidden bg-[#121215] border border-white/10 flex items-center justify-center">
              <img
                src={originalImage}
                alt="Original Low-Light"
                className="w-full h-full object-contain"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-xs text-white border border-white/10 font-semibold">
                Before
              </span>
            </div>
            <div className="relative h-full rounded-2xl overflow-hidden bg-[#121215] border border-white/10 flex items-center justify-center">
              <img
                src={enhancedImage || originalImage}
                alt="Enhanced Output"
                className="w-full h-full object-contain"
              />
              <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-xs text-white border border-white/10 font-semibold">
                After
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
