import React from 'react';
import { motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';

interface LoadingScreenProps {
  visible: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      role="status"
      aria-live="polite"
      aria-label="Carregando ONOFRE'S CELL"
      className="fixed inset-0 z-50 bg-[#080A0F] flex flex-col items-center justify-center px-6"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center gap-6 text-center"
      >
        <BrandLogo variant="loading" />

        <div className="w-48 sm:w-56 space-y-2.5">
          <div className="h-1 w-full rounded-full bg-[#11151D] overflow-hidden border border-white/10">
            <div className="h-full w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#06B6D4] to-[#F97316] animate-brand-loader" />
          </div>
          <p className="text-xs font-medium text-slate-400">
            Preparando ambiente técnico...
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
