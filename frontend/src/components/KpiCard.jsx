import React from 'react';
import { motion } from 'framer-motion';
import StatusBadge from './StatusBadge';
import { AnimatedNumber } from './HardwareAnimations';

export default function KpiCard({
  title,
  value,
  unit,
  icon: Icon,
  status = 'Normal',
  rangeText,
  updatedAt,
  accent = 'emerald',
  visual,
  decimals,
}) {
  const accentMap = {
    emerald: 'border-emerald-200 bg-white',
    amber: 'border-amber-200 bg-white',
    sky: 'border-sky-200 bg-white',
    rose: 'border-rose-200 bg-white',
  };

  const iconBgMap = {
    emerald: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    sky: 'bg-sky-100 text-sky-700',
    rose: 'bg-rose-100 text-rose-700',
  };

  const isNumeric = typeof value === 'number' || (!isNaN(Number(value)) && value !== '' && typeof value !== 'boolean');
  const resolvedDecimals =
    decimals !== undefined ? decimals : String(value).includes('.') ? 1 : 0;

  const isAlerting = status === 'Critical' || status === 'Warning';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: 0,
        boxShadow: isAlerting
          ? status === 'Critical'
            ? ['0 0 0 0 rgba(225,29,72,0.18)', '0 0 0 8px rgba(225,29,72,0)', '0 0 0 0 rgba(225,29,72,0.18)']
            : ['0 0 0 0 rgba(217,119,6,0.16)', '0 0 0 6px rgba(217,119,6,0)', '0 0 0 0 rgba(217,119,6,0.16)']
          : '0 1px 2px rgba(15,23,42,0.06)',
      }}
      transition={
        isAlerting
          ? {
              opacity: { duration: 0.3 },
              y: { duration: 0.3 },
              boxShadow: { repeat: Infinity, duration: 2.0, ease: 'easeInOut' },
            }
          : { duration: 0.3 }
      }
      whileHover={{ y: -2 }}
      className={`rounded-2xl border-2 p-5 transition-colors ${
        status === 'Critical'
          ? 'border-rose-400 bg-rose-50/40'
          : status === 'Warning'
            ? 'border-amber-400 bg-amber-50/30'
            : accentMap[accent] || accentMap.emerald
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconBgMap[accent] || iconBgMap.emerald}`}>
            {Icon && <Icon className="h-7 w-7" />}
          </div>
          {visual}
        </div>
        <StatusBadge status={status} />
      </div>

      <p className="mt-4 text-sm font-semibold text-slate-600">{title}</p>
      <div className="mt-1 flex items-baseline gap-1">
        <span className="text-3xl font-extrabold tracking-tight text-slate-900">
          {isNumeric ? <AnimatedNumber value={Number(value)} decimals={resolvedDecimals} /> : value}
        </span>
        {unit && <span className="text-lg font-bold text-slate-500">{unit}</span>}
      </div>

      {rangeText && <p className="mt-2 text-xs font-medium text-slate-500">{rangeText}</p>}
      {updatedAt && <p className="mt-1 text-xs text-slate-400">{updatedAt}</p>}
    </motion.div>
  );
}
