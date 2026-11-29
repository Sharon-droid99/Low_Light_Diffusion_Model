import React from 'react';
import { motion } from 'framer-motion';
import { Zap, GitBranch, Layers, ArrowDown, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-amber-500/5 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-10 left-1/3 w-[300px] h-[300px] bg-amber-400/5 blur-[90px] pointer-events-none rounded-full animate-ambient-pulse" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        {/* Micro-badge */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span className="font-mono text-xs text-zinc-300 font-medium tracking-wide">
            Conditional Diffusion Optimization • LOL-v2 Real
          </span>
        </motion.div>

        {/* Hero calligraphy heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-4"
        >
          <h1 className="font-calligraphy text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600/90 leading-tight tracking-wide drop-shadow-2xl">
            LuxAdapt Studio
          </h1>
        </motion.div>

        {/* Technical Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-2xl mx-auto font-sans text-base sm:text-lg md:text-xl text-zinc-300 font-normal leading-relaxed mb-4"
        >
          Uncertainty-Guided Adaptive Diffusion for Low-Light Restoration
        </motion.p>

        {/* Secondary description */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="max-w-xl mx-auto font-sans text-xs sm:text-sm text-zinc-400 font-light leading-relaxed mb-10"
        >
          Cuts inference latency by <span className="font-mono text-emerald-400 font-medium">-55.7%</span> on median inputs by early-stopping verified clean frames at 5 steps, while dynamically allocating an 8-step matched-grid refinement only when latent uncertainty <span className="font-mono text-amber-400 font-medium">U(x₁)</span> requires it.
        </motion.p>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-4 mb-20"
        >
          <a
            href="#studio"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-zinc-950 font-sans font-semibold text-sm tracking-wide shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 group"
          >
            Launch Restoration Studio
            <ArrowDown className="w-4 h-4 text-zinc-950 group-hover:translate-y-0.5 transition-transform" />
          </a>
          <a
            href="#benchmark"
            className="px-6 py-3.5 rounded-xl bg-[#14161F] text-zinc-200 border border-white/[0.08] font-sans font-medium text-sm tracking-wide hover:bg-[#1A1D29] hover:border-white/15 transition-all"
          >
            Explore Quantitative Benchmark
          </a>
        </motion.div>

        {/* 3-Card Architecture Strip */}
        <motion.div
          id="architecture"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto text-left"
        >
          {/* Card 1 */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500/60 to-emerald-500/10" />
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <div className="font-mono text-[11px] font-semibold text-emerald-400 tracking-wider uppercase mb-1">
              Stage 1: Fast Pass
            </div>
            <h3 className="font-sans font-semibold text-base text-zinc-100 mb-2">
              5-Step Fast Trajectory
            </h3>
            <p className="font-sans text-xs text-zinc-400 leading-relaxed font-light">
              Executes a compact 5-step DDIM/DPM-Solver++ schedule directly from pure Gaussian noise conditioned on the concatenated low-light input.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-amber-500/30 transition-colors">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-amber-500/60 to-amber-500/10" />
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
              <GitBranch className="w-5 h-5" />
            </div>
            <div className="font-mono text-[11px] font-semibold text-amber-400 tracking-wider uppercase mb-1">
              Stage 2: Gating
            </div>
            <h3 className="font-sans font-semibold text-base text-zinc-100 mb-2">
              Uncertainty Gate U(x₁)
            </h3>
            <p className="font-sans text-xs text-zinc-400 leading-relaxed font-light">
              Computes the MSE variance between consecutive predicted original samples x₀. If U(x₁) ≤ τ, inference halts early with zero wasted compute.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-indigo-500/60 to-indigo-500/10" />
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <div className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider uppercase mb-1">
              Stage 3: Refinement
            </div>
            <h3 className="font-sans font-semibold text-base text-zinc-100 mb-2">
              Matched-Grid Refinement
            </h3>
            <p className="font-sans text-xs text-zinc-400 leading-relaxed font-light">
              When U(x₁) &gt; τ, noise is injected into x₁ and the final 8 steps of a 20-step schedule are executed to resolve dark high-frequency textures.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
