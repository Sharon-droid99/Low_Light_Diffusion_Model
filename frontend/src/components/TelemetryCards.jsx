import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Layers, Clock, Activity, Check } from 'lucide-react';

export default function TelemetryCards({ telemetry, activeMode, activeTau }) {
  if (!telemetry) return null;

  const isRefined = telemetry.refined;
  const isAdaptive = activeMode === 'Proposed Adaptive';

  let decisionLabel = 'Standard Schedule';
  let decisionBadge = 'Fixed';
  let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200';
  let cardBorder = 'border-l-blue-600';
  let DecisionIcon = CheckCircle2;

  if (isRefined) {
    decisionLabel = 'Refined';
    decisionBadge = 'High Uncertainty';
    badgeClass = 'bg-amber-50 text-amber-700 border-amber-200';
    cardBorder = 'border-l-amber-500';
    DecisionIcon = AlertTriangle;
  } else if (isAdaptive) {
    decisionLabel = 'Early Stopped';
    decisionBadge = 'Early Stop';
    badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    cardBorder = 'border-l-emerald-500';
    DecisionIcon = Check;
  }

  const uVal =
    telemetry.uncertainty !== null && telemetry.uncertainty !== undefined
      ? telemetry.uncertainty.toFixed(6)
      : 'N/A';

  const cards = [
    {
      title: 'Decision',
      icon: DecisionIcon,
      value: decisionLabel,
      badge: decisionBadge,
      badgeClass: badgeClass,
      borderClass: cardBorder,
    },
    {
      title: 'Uncertainty U(x1)',
      icon: Activity,
      value: uVal,
      badge: isAdaptive ? `τ = ${Number(activeTau).toFixed(6)}` : null,
      badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
      borderClass: 'border-l-blue-600',
    },
    {
      title: 'Denoising Steps',
      icon: Layers,
      value: `${telemetry.steps} Steps`,
      borderClass: 'border-l-blue-600',
    },
    {
      title: 'Latency',
      icon: Clock,
      value: `${telemetry.latency_ms} ms`,
      borderClass: 'border-l-blue-600',
      badge: telemetry.device || 'CUDA',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
      {cards.map((c, i) => {
        const IconComponent = c.icon;
        return (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.04 }}
            className={`bg-white p-2.5 rounded-lg border border-slate-200 border-l-[3.5px] ${c.borderClass} shadow-2xs flex flex-col justify-between`}
          >
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="font-bold text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <IconComponent className="w-3 h-3 text-slate-400" />
                {c.title}
              </span>
              {c.badge && (
                <span
                  className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${c.badgeClass}`}
                >
                  {c.badge}
                </span>
              )}
            </div>

            <div className="text-base font-bold text-slate-900 tracking-tight">
              {c.value}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
