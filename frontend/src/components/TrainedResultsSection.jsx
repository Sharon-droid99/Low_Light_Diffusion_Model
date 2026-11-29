import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Layers, Eye, CheckCircle2, ArrowLeft } from 'lucide-react';
import ComparisonSection from './ComparisonSection';

export default function TrainedResultsSection({
  uploadedFile,
  sampler,
  tau,
  seed,
  backendUrl,
  onBack,
}) {
  const benchmarkRows = [
    {
      model: 'Fixed Few-Step (5)',
      psnr: '15.10',
      ssim: '0.5221',
      lpips: '0.4442',
      latency: '163.6 ms',
      steps: '5.0',
      refine: '0.0%',
      badge: 'Fastest',
      badgeClass: 'bg-white/5 text-zinc-300 border-white/10',
      highlight: false,
    },
    {
      model: 'Adaptive (tau = 0.000016, 70th)',
      psnr: '15.15',
      ssim: '0.5857',
      lpips: '0.3864',
      latency: '238.1 ms',
      steps: '7.4',
      refine: '30.0%',
      badge: 'Aggressive Speed',
      badgeClass: 'bg-white/5 text-zinc-300 border-white/10',
      highlight: false,
    },
    {
      model: 'Adaptive (tau = 0.000015, 50th)',
      psnr: '15.22',
      ssim: '0.6273',
      lpips: '0.3455',
      latency: '288.0 ms',
      steps: '9.0',
      refine: '50.0%',
      badge: 'Optimal Balance',
      badgeClass: 'bg-white text-zinc-950 font-bold',
      highlight: true,
    },
    {
      model: 'Adaptive (tau = 0.000014, 30th)',
      psnr: '15.27',
      ssim: '0.6697',
      lpips: '0.3025',
      latency: '345.7 ms',
      steps: '10.6',
      refine: '70.0%',
      badge: 'Extra Cleaning',
      badgeClass: 'bg-white/5 text-zinc-300 border-white/10',
      highlight: false,
    },
    {
      model: 'Fixed Multi-Step (20)',
      psnr: '17.77',
      ssim: '0.8505',
      lpips: '0.2250',
      latency: '650.2 ms',
      steps: '20.0',
      refine: '0.0%',
      badge: 'Slowest',
      badgeClass: 'bg-white/5 text-zinc-300 border-white/10',
      highlight: false,
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 py-4">
      {/* Top Bar with Back Button */}
      {onBack && (
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <button
            type="button"
            onClick={onBack}
            className="text-xs text-zinc-400 hover:text-white px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/10 border border-white/10 flex items-center gap-1.5 font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>&larr; Back to Studio</span>
          </button>
        </div>
      )}

      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto">
        <h2 className="font-bold text-2xl sm:text-3xl text-white tracking-tight">
          Trained Results on LOL-v2 Real Dataset
        </h2>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="bg-[#121215] p-5 rounded-2xl border border-white/10 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-400" />
              Time Saved
            </span>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-semibold">
              vs. 20-Step
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            -55.7% Faster
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-[#121215] p-5 rounded-2xl border border-white/10 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-zinc-300" />
              SSIM
            </span>
            <span className="text-[10px] text-zinc-300 bg-white/10 px-2 py-0.5 rounded-full border border-white/10 font-semibold">
              vs. 5-Step
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            +0.1052 Higher
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-[#121215] p-5 rounded-2xl border border-white/10 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-xs text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-zinc-300" />
              LPIPS
            </span>
            <span className="text-[10px] text-zinc-300 bg-white/10 px-2 py-0.5 rounded-full border border-white/10 font-semibold">
              Lower is Better
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">
            -0.0987 Less Error
          </div>
        </div>
      </div>

      {/* Quantitative Table */}
      <div className="bg-[#121215] rounded-2xl overflow-hidden border border-white/10 shadow-xl">
        <div className="px-5 py-3.5 bg-[#16161a] border-b border-white/10 flex items-center justify-between">
          <span className="font-bold text-xs uppercase tracking-wider text-zinc-200">
            Quantitative Test Benchmark
          </span>
          <span className="text-[11px] font-medium text-zinc-400">
            LOL-v2 Real Test Split
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#141417] text-zinc-400 uppercase text-[11px] border-b border-white/10 font-semibold">
              <tr>
                <th className="py-3 px-5">Setting</th>
                <th className="py-3 px-4">SSIM (↑)</th>
                <th className="py-3 px-4">LPIPS (↓)</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-4">Steps</th>
                <th className="py-3 px-4 text-right">Refine Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {benchmarkRows.map((r) => (
                <tr
                  key={r.model}
                  className={`transition-colors ${
                    r.highlight
                      ? 'bg-white/[0.08] hover:bg-white/[0.12] font-semibold text-white'
                      : 'hover:bg-white/[0.02]'
                  }`}
                >
                  <td className="py-3.5 px-5">
                    <div className="font-medium text-white flex items-center gap-2">
                      {r.highlight && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}
                      <span>{r.model}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${r.badgeClass}`}>
                        {r.badge}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-emerald-400 font-semibold">{r.ssim}</td>
                  <td className="py-3.5 px-4 text-zinc-300 font-semibold">{r.lpips}</td>
                  <td className="py-3.5 px-4 text-zinc-200 font-medium">{r.latency}</td>
                  <td className="py-3.5 px-4 text-zinc-400 font-medium">{r.steps}</td>
                  <td className="py-3.5 px-4 text-right text-zinc-300 font-medium">{r.refine}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3-Way Latency & Output Comparison Tool */}
      <ComparisonSection
        uploadedFile={uploadedFile}
        sampler={sampler}
        tau={tau}
        seed={seed}
        backendUrl={backendUrl}
      />
    </div>
  );
}
