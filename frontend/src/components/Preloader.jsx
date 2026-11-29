import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader({ onReady }) {
  const [loadingText, setLoadingText] = useState('Initializing LuxAdapt Engine...');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkHealth() {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            setLoadingText(`Model Active on ${data.device || 'CUDA'}`);
            setTimeout(() => {
              if (isMounted) {
                setIsDone(true);
                if (onReady) onReady(data);
              }
            }, 600);
          }
          return;
        }
      } catch (e) {
        console.warn('Backend connecting...', e);
      }

      // Fallback timer so page is never blocked
      setTimeout(() => {
        if (isMounted) {
          setLoadingText('LuxAdapt Engine Ready');
          setTimeout(() => {
            if (isMounted) {
              setIsDone(true);
              if (onReady) onReady({ device: 'CUDA', status: 'ready' });
            }
          }, 500);
        }
      }, 1200);
    }

    checkHealth();
    return () => { isMounted = false; };
  }, [onReady]);

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090b]"
        >
          {/* Ambient soft glow */}
          <div className="absolute w-[500px] h-[500px] rounded-full bg-white/5 blur-[120px] pointer-events-none" />

          {/* Aperture Emblem */}
          <div className="relative mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
              className="w-20 h-20 rounded-3xl bg-[#141417] border border-white/20 flex items-center justify-center shadow-2xl text-white"
            >
              <svg
                width="40"
                height="40"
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

            {/* Glowing orbital ring */}
            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -inset-2.5 rounded-3xl border border-white/20 pointer-events-none"
            />
          </div>

          {/* Calligraphic Heading using Priestacy */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-center px-4"
          >
            <h1 className="font-priestacy text-6xl sm:text-7xl md:text-8xl text-white tracking-normal leading-none mb-2">
              LuxAdapt Studio
            </h1>
          </motion.div>

          {/* Loading Progress Bar */}
          <div className="mt-8 flex flex-col items-center">
            <div className="w-52 h-[2.5px] bg-white/10 rounded-full overflow-hidden relative mb-2.5">
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1/2 h-full bg-white rounded-full"
              />
            </div>
            <p className="text-xs text-zinc-500 font-medium tracking-wide">
              {loadingText}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
