import React, { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

/**
 * Smoothly animates numeric sensor readouts on value updates.
 */
export function AnimatedNumber({ value, decimals = 0 }) {
  const num = Number(value);
  const safeNum = Number.isFinite(num) ? num : 0;
  const spring = useSpring(safeNum, { stiffness: 120, damping: 20 });
  const [display, setDisplay] = useState(() => safeNum.toFixed(decimals));

  useEffect(() => {
    spring.set(safeNum);
  }, [safeNum, spring]);

  useEffect(() => {
    const unsubscribe = spring.on('change', (latest) => {
      setDisplay(Number(latest).toFixed(decimals));
    });
    return unsubscribe;
  }, [spring, decimals]);

  return <span>{display}</span>;
}

/**
 * Animated SVG Exhaust Fan blades: spin smoothly when ON, decelerate when OFF.
 */
export function AnimatedFanSvg({ isOn, size = 44 }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <motion.svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        animate={isOn ? { rotate: 360 } : { rotate: 0 }}
        transition={
          isOn
            ? { repeat: Infinity, duration: 0.9, ease: 'linear' }
            : { duration: 1.4, ease: 'easeOut' }
        }
      >
        <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
        {/* 4 aerofoil blades */}
        {[0, 90, 180, 270].map((angle) => (
          <path
            key={angle}
            d="M32 32 C26 20, 24 10, 32 8 C39 10, 38 22, 32 32 Z"
            fill="currentColor"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="5.5" fill="#ffffff" stroke="currentColor" strokeWidth="2.5" />
      </motion.svg>
    </div>
  );
}

/**
 * Animated water droplets + rising/falling liquid wave fill gauge.
 */
export function AnimatedWaterGauge({ isOn = false, level = 50, height = 56 }) {
  const clamped = Math.max(8, Math.min(95, Number(level) || 48));

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-sky-200 bg-sky-50"
      style={{ width: height, height }}
    >
      {/* Rising/falling wave fill */}
      <motion.div
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 to-cyan-400"
        initial={false}
        animate={{ height: `${clamped}%` }}
        transition={{ type: 'spring', stiffness: 70, damping: 16 }}
      >
        <motion.div
          className="absolute -top-2 left-0 h-3 w-[200%] rounded-full bg-cyan-300/70"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, duration: isOn ? 1.4 : 3.2, ease: 'linear' }}
        />
      </motion.div>

      {/* Flowing water droplets when irrigation pump is ON */}
      {isOn && (
        <div className="pointer-events-none absolute inset-0 flex justify-around">
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              className="h-2 w-1.5 rounded-full bg-white/90 shadow-sm"
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: [0, height - 8], opacity: [0, 1, 0] }}
              transition={{
                repeat: Infinity,
                duration: 0.9,
                delay: idx * 0.28,
                ease: 'easeIn',
              }}
            />
          ))}
        </div>
      )}

      <span className="relative z-10 flex h-full w-full items-center justify-center text-[11px] font-extrabold text-slate-900 drop-shadow-sm">
        {Math.round(clamped)}%
      </span>
    </div>
  );
}

/**
 * Warm pulsing radial sunbeam glow around Grow Light icon when ON.
 */
export function AnimatedGrowLight({ isOn, children }) {
  return (
    <div className="relative flex items-center justify-center">
      {isOn && (
        <>
          <motion.span
            className="absolute inset-0 rounded-2xl bg-amber-400/50 blur-md"
            animate={{ scale: [1, 1.45, 1], opacity: [0.55, 0.9, 0.55] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          />
          <motion.svg
            viewBox="0 0 64 64"
            className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)] text-amber-400"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="2"
                x2="32"
                y2="9"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
          </motion.svg>
        </>
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Smoothly animated SVG thermometer mercury column.
 */
export function AnimatedThermometer({ temperature = 28.5, status = 'Normal', height = 46 }) {
  const pct = Math.max(10, Math.min(95, ((Number(temperature) || 25) / 50) * 100));
  const color = status === 'Critical' ? '#e11d48' : status === 'Warning' ? '#d97706' : '#059669';

  return (
    <svg viewBox="0 0 32 64" height={height} width={height * 0.5} className="shrink-0">
      {/* Outer glass tube */}
      <rect x="11" y="4" width="10" height="40" rx="5" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
      <circle cx="16" cy="50" r="10" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
      {/* Mercury column */}
      <motion.rect
        x="13.5"
        width="5"
        rx="2.5"
        fill={color}
        initial={false}
        animate={{
          y: 44 - (pct / 100) * 36,
          height: (pct / 100) * 36 + 4,
        }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
      />
      <circle cx="16" cy="50" r="7" fill={color} />
    </svg>
  );
}
