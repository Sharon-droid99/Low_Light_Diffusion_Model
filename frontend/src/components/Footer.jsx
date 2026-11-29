import React from 'react';
import { ArrowUp, Camera, Cpu } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#09090b] py-6 text-zinc-500 text-xs mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400">
            <Camera className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-zinc-300">LuxAdapt Studio</span>
              <span className="text-[10px] text-zinc-500 font-semibold">v2.0</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-none mt-0.5">
              Uncertainty-Guided Adaptive Diffusion for Low-Light Restoration
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-zinc-500" />
            UNet2D EMA &bull; 1000-Step Schedulers
          </span>
          <button
            onClick={scrollToTop}
            className="hover:text-white transition-colors flex items-center gap-1 text-zinc-400 font-medium"
          >
            Top
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
}
