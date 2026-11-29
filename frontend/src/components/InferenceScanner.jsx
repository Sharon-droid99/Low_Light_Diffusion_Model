import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function InferenceScanner({ mode, sampler }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 0.1);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md rounded-3xl overflow-hidden">
      {/* Animated laser beam scanning vertically */}
      <div className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_#ffffff] animate-beam-scan pointer-events-none" />

      {/* Ambient background glow */}
      <div className="absolute w-52 h-52 rounded-full bg-white/10 blur-[60px] pointer-events-none" />

      {/* Center Spinner & Status */}
      <div className="relative z-10 flex flex-col items-center p-6 text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="w-14 h-14 rounded-2xl bg-[#18181c] border border-white/20 flex items-center justify-center text-white mb-4 shadow-2xl"
        >
          <svg
            width="26"
            height="26"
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
        </motion.div>

        <h4 className="font-bold text-base text-white mb-1">
          Restoring Photo...
        </h4>
        <p className="text-xs text-zinc-400 mb-3">
          {sampler} &bull; {mode}
        </p>

        {/* Elapsed counter */}
        <div className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-white font-semibold">
          {seconds.toFixed(1)}s elapsed
        </div>
      </div>
    </div>
  );
}
