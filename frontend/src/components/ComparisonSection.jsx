import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export default function ComparisonSection({
  uploadedFile,
  sampler,
  tau,
  seed,
  backendUrl,
}) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const handleRunComparison = async () => {
    if (!uploadedFile) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', uploadedFile);
    formData.append('sampler', sampler);
    formData.append('tau', tau);
    formData.append('seed', seed);

    try {
      const res = await fetch(`${backendUrl}/compare`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || 'Failed to execute 3-way comparison.');
      }

      const resJson = await res.json();
      setData(resJson);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = data
    ? data.comparison_table.map((r) => {
        let color = '#52525b';
        if (r.mode.includes('5')) color = '#10B981';
        else if (r.mode.includes('Adaptive')) color = '#FFFFFF';
        return {
          name: r.mode.replace('Fixed ', ''),
          latency: r.latency_ms,
          steps: r.steps,
          saved: r.speedup_pct,
          color,
        };
      })
    : [];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-[#18181c] border border-white/10 p-2.5 rounded-xl shadow-xl text-xs">
          <div className="font-semibold text-white mb-0.5">{d.name}</div>
          <div className="text-zinc-200 font-bold">Latency: {d.latency} ms</div>
          <div className="text-zinc-400">Steps: {d.steps}</div>
          <div className="text-emerald-400 font-semibold">Speedup: +{d.saved}% vs 20-Step</div>
        </div>
      );
    }
    return null;
  };

  return (
    <section id="comparison" className="pt-4 pb-8">
      <div className="bg-[#121215] rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-bold text-xl sm:text-2xl text-white tracking-tight">
              3-Way Latency &amp; Output Comparison
            </h2>
          </div>

          <button
            onClick={handleRunComparison}
            disabled={!uploadedFile || loading}
            className="px-5 py-2.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 active:scale-95 font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
          >
            {loading ? (
              <>
                <RefreshCw className="animate-spin h-3.5 w-3.5 text-zinc-950" />
                <span>Benchmarking...</span>
              </>
            ) : (
              <>
                <span>Run Comparison</span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-950" />
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs mb-4">
            Error: {error}
          </div>
        )}

        {/* Results view */}
        {data && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6 pt-4 border-t border-white/10"
          >
            {/* Table & Chart Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
              {/* Structured Comparison Table */}
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#16161a]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#18181c] text-zinc-400 text-[11px] uppercase border-b border-white/10 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Mode</th>
                      <th className="py-3 px-4">Steps</th>
                      <th className="py-3 px-4">Latency</th>
                      <th className="py-3 px-4 text-right">Saved vs. 20-Step</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-zinc-300">
                    {data.comparison_table.map((row) => (
                      <tr key={row.mode} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4 font-medium text-white">
                          {row.mode}
                        </td>
                        <td className="py-3 px-4 text-zinc-400 font-medium">{row.steps}</td>
                        <td className="py-3 px-4 text-white font-bold">
                          {row.latency_ms} ms
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              row.speedup_pct > 0
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'text-zinc-500 border-transparent'
                            }`}
                          >
                            {row.speedup_str}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Recharts Latency Bar Chart */}
              <div className="p-4 rounded-2xl border border-white/10 bg-[#16161a] flex flex-col justify-between h-[180px]">
                <div className="text-[10px] text-zinc-400 uppercase tracking-wider mb-1 font-semibold">
                  Latency Profiling (ms, Lower is Better)
                </div>
                <div className="w-full h-[130px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 0, right: 15, left: 15, bottom: 0 }}
                    >
                      <XAxis
                        type="number"
                        stroke="#71717a"
                        fontSize={10}
                        fontFamily="Inter"
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        stroke="#d4d4d8"
                        fontSize={10}
                        fontFamily="Inter"
                        tickLine={false}
                        axisLine={false}
                        width={85}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="latency" radius={[0, 4, 4, 0]} barSize={18}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 3-Column Visual Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* Few-Step 5 */}
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#16161a]">
                <div className="px-4 py-2.5 bg-[#18181c] border-b border-white/10 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    5-Step Fast Path
                  </span>
                  <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                    {data.results['Fixed Few-Step (5)']?.latency_ms} ms
                  </span>
                </div>
                <div className="p-3 bg-black aspect-[4/3] flex items-center justify-center">
                  <img
                    src={data.results['Fixed Few-Step (5)']?.image}
                    alt="Fixed Few-Step 5"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              </div>

              {/* Proposed Adaptive */}
              <div className="rounded-2xl overflow-hidden border border-white/30 bg-[#16161a] shadow-xl">
                <div className="px-4 py-2.5 bg-[#1c1c22] border-b border-white/20 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    Adaptive ({data.results['Proposed Adaptive']?.steps} Steps)
                  </span>
                  <span className="text-white bg-white/10 px-2 py-0.5 rounded-full border border-white/20 font-bold">
                    {data.results['Proposed Adaptive']?.latency_ms} ms
                  </span>
                </div>
                <div className="p-3 bg-black aspect-[4/3] flex items-center justify-center">
                  <img
                    src={data.results['Proposed Adaptive']?.image}
                    alt="Proposed Adaptive"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              </div>

              {/* Multi-Step 20 */}
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#16161a]">
                <div className="px-4 py-2.5 bg-[#18181c] border-b border-white/10 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    20-Step Multi-Step
                  </span>
                  <span className="text-zinc-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/10 font-bold">
                    {data.results['Fixed Multi-Step (20)']?.latency_ms} ms
                  </span>
                </div>
                <div className="p-3 bg-black aspect-[4/3] flex items-center justify-center">
                  <img
                    src={data.results['Fixed Multi-Step (20)']?.image}
                    alt="Fixed Multi-Step 20"
                    className="w-full h-full object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
