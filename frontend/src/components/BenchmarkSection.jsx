import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Grid, Eye, CheckCircle2 } from 'lucide-react';

export default function BenchmarkSection() {
  const benchmarkRows = [
    {
      model: 'Fixed Few-Step (5)',
      psnr: '15.10',
      ssim: '0.5221',
      lpips: '0.4442',
      latency: '163.6',
      steps: '5.0',
      refine: '0.0%',
      highlight: false,
    },
    {
      model: 'Adaptive (tau = 0.000016, 70th)',
      psnr: '15.15',
      ssim: '0.5857',
      lpips: '0.3864',
      latency: '238.1',
      steps: '7.4',
      refine: '30.0%',
      highlight: false,
    },
    {
      model: 'Adaptive (tau = 0.000015, 50th)',
      psnr: '15.22',
      ssim: '0.6273',
      lpips: '0.3455',
      latency: '288.0',
      steps: '9.0',
      refine: '50.0%',
      highlight: true, // median calibrated optimal
    },
    {
      model: 'Adaptive (tau = 0.000014, 30th)',
      psnr: '15.27',
      ssim: '0.6697',
      lpips: '0.3025',
      latency: '345.7',
      steps: '10.6',
      refine: '70.0%',
      highlight: false,
    },
    {
      model: 'Fixed Multi-Step (20)',
      psnr: '17.77',
      ssim: '0.8505',
      lpips: '0.2250',
      latency: '650.2',
      steps: '20.0',
      refine: '0.0%',
      highlight: false,
    },
  ];

  return (
    <section id="benchmark" className="pt-10 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-mono text-zinc-300 mb-3">
            Quantitative Evaluation • LOL-v2 Real
          </div>
          <h2 className="font-sans font-bold text-2xl sm:text-3xl text-zinc-100 tracking-tight">
            Pareto-Optimal Restoration Benchmark
          </h2>
          <p className="font-sans text-xs sm:text-sm text-zinc-400 font-light mt-2">
            Evaluated on all 100 paired real-world low-light capture test splits of the LOL-v2 Real dataset.
          </p>
        </div>

        {/* 3 Executive KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* KPI 1 */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="glass-panel p-6 rounded-2xl border-l-[3.5px] border-l-emerald-500 relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-sans font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-emerald-400" />
                Latency Reduction
              </span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                vs 20-Step
              </span>
            </div>
            <div className="font-mono text-4xl font-extrabold text-zinc-100 tracking-tight mb-2">
              -55.7%
            </div>
            <p className="font-sans text-xs text-zinc-400 font-light leading-relaxed">
              At median calibrated threshold (τ = 0.000015), cut average runtime from 650.2 ms down to 288.0 ms.
            </p>
          </motion.div>

          {/* KPI 2 */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="glass-panel p-6 rounded-2xl border-l-[3.5px] border-l-indigo-500 relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-sans font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <Grid className="w-4 h-4 text-indigo-400" />
                Structural Gain (SSIM)
              </span>
              <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                vs 5-Step
              </span>
            </div>
            <div className="font-mono text-4xl font-extrabold text-zinc-100 tracking-tight mb-2">
              +0.1052
            </div>
            <p className="font-sans text-xs text-zinc-400 font-light leading-relaxed">
              Substantial structural fidelity uplift (0.6273 vs. 0.5221) by resolving high-uncertainty regions with matched-grid refinement.
            </p>
          </motion.div>

          {/* KPI 3 */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="glass-panel p-6 rounded-2xl border-l-[3.5px] border-l-amber-500 relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-sans font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-amber-400" />
                Perceptual Error Gain (LPIPS)
              </span>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                Lower is Better
              </span>
            </div>
            <div className="font-mono text-4xl font-extrabold text-zinc-100 tracking-tight mb-2">
              -0.0987
            </div>
            <p className="font-sans text-xs text-zinc-400 font-light leading-relaxed">
              Drastically reduces perceptual distance error from 0.4442 down to 0.3455, eliminating gray haze artifacts.
            </p>
          </motion.div>
        </div>

        {/* 5-Row Benchmark Table */}
        <div className="glass-panel rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#12141F] text-zinc-400 uppercase text-[11px] border-b border-white/[0.08]">
                <tr>
                  <th className="py-4 px-6 font-sans font-bold">Model Configuration</th>
                  <th className="py-4 px-5">PSNR (dB)</th>
                  <th className="py-4 px-5">SSIM ↑</th>
                  <th className="py-4 px-5">LPIPS ↓</th>
                  <th className="py-4 px-5">Latency (ms)</th>
                  <th className="py-4 px-5">Avg Steps</th>
                  <th className="py-4 px-6 text-right">Refinement Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-zinc-300">
                {benchmarkRows.map((r) => (
                  <tr
                    key={r.model}
                    className={`transition-colors ${
                      r.highlight
                        ? 'bg-amber-500/[0.06] hover:bg-amber-500/[0.10]'
                        : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="py-4 px-6 font-sans font-medium text-zinc-100 flex items-center gap-2">
                      {r.highlight && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                      )}
                      <span>{r.model}</span>
                      {r.highlight && (
                        <span className="font-mono text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30 ml-2">
                          OPTIMAL PARETO
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 text-zinc-200">{r.psnr}</td>
                    <td className="py-4 px-5 text-emerald-400 font-semibold">{r.ssim}</td>
                    <td className="py-4 px-5 text-amber-400 font-semibold">{r.lpips}</td>
                    <td className="py-4 px-5 text-zinc-300">{r.latency} ms</td>
                    <td className="py-4 px-5 text-zinc-400">{r.steps}</td>
                    <td className="py-4 px-6 text-right font-medium text-zinc-300">
                      {r.refine}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Technical Takeaway Card */}
        <div className="mt-5 p-4 rounded-xl bg-[#0F111A] border border-white/[0.08] flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="font-sans text-xs text-zinc-400 leading-relaxed font-light">
            <strong className="text-zinc-200 font-semibold">Technical Finding:</strong> At τ = 0.000015 (empirical median), Proposed Adaptive establishes a Pareto-optimal operating point: it cuts inference latency by 55.7% compared to Fixed Multi-Step (20) while improving SSIM by +0.1052 and LPIPS by -0.0987 over Fixed Few-Step (5).
          </p>
        </div>
      </div>
    </section>
  );
}
