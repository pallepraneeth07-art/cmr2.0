import React from 'react';
import { motion } from 'framer-motion';

const STYLES = {
  Normal: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Online: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  'Confirmed ON': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  Warning: 'bg-amber-100 text-amber-900 border-amber-300',
  PENDING_ACK: 'bg-amber-100 text-amber-900 border-amber-300',
  Critical: 'bg-rose-100 text-rose-900 border-rose-300',
  Offline: 'bg-slate-200 text-slate-700 border-slate-300',
  'In Transit': 'bg-sky-100 text-sky-900 border-sky-300',
};

export default function StatusBadge({ status, label }) {
  const cls = STYLES[status] || 'bg-slate-100 text-slate-800 border-slate-300';
  const isOnline = status === 'Online' || status === 'Normal' || status === 'CONFIRMED';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${cls}`}>
      <span className="relative flex h-2.5 w-2.5 items-center justify-center">
        {isOnline && (
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-emerald-500"
            animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeOut' }}
          />
        )}
        <span
          className={`relative h-2 w-2 rounded-full ${
            isOnline
              ? 'bg-emerald-600'
              : status === 'Warning' || status === 'PENDING_ACK'
                ? 'bg-amber-600 animate-pulse'
                : status === 'Critical'
                  ? 'bg-rose-600 animate-ping'
                  : status === 'In Transit'
                    ? 'bg-sky-600'
                    : 'bg-slate-500'
          }`}
        />
      </span>
      {label || status}
    </span>
  );
}
