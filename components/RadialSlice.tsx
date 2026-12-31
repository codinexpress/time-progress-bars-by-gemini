import React from 'react';
import { RadialSliceProps } from '../types';

const RadialSlice: React.FC<RadialSliceProps> = ({
  label,
  percentage,
  details,
  icon,
  sliceColor = '#34d399',
  trackColor = '#27272a',
  mainValueColor,
  isMaximized = false,
  sizeClassName,
  decimalPlaces,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const outerR = 40;
  const strokeR = outerR / 2;
  const circ = 2 * Math.PI * strokeR;
  const dashOffset = circ * (1 - clamped / 100);
  const valueColor = mainValueColor || sliceColor;
  const containerSize = sizeClassName || (isMaximized ? 'w-60 h-60 sm:w-72 sm:h-72' : 'w-32 h-32 sm:w-36 sm:h-36');

  return (
    <div className={`${isMaximized ? 'w-full' : 'p-5'} flex flex-col items-center gap-4`}>
      <div className={`flex items-center gap-2 ${isMaximized ? '' : 'self-start pr-20'}`}>
        {icon && <span style={{ color: sliceColor }}>{icon}</span>}
        <span className={`font-display font-semibold text-[var(--fg)] ${isMaximized ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'}`}>
          {label}
        </span>
      </div>

      <div className={`relative ${containerSize}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r={outerR} fill={trackColor} />
          {clamped > 0.01 && (
            <circle
              cx="50"
              cy="50"
              r={strokeR}
              fill="none"
              stroke={sliceColor}
              strokeWidth={outerR}
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 50 50)"
            />
          )}
        </svg>
      </div>

      <div
        className={`font-mono font-semibold tabular-nums ${isMaximized ? 'text-4xl sm:text-5xl' : 'text-xl sm:text-2xl'}`}
        style={{ color: valueColor }}
      >
        {clamped.toFixed(decimalPlaces)}%
      </div>

      {details && (
        <div className={`w-full flex items-center justify-between gap-2 text-xs font-mono tabular-nums ${isMaximized ? 'max-w-md pt-4 border-t border-[var(--border)] text-sm' : 'pt-3 border-t border-[var(--border)]'}`}>
          <span className="text-[var(--fg-muted)] truncate">{details.elapsed}</span>
          <span className="text-[var(--fg-subtle)] shrink-0">{details.remaining} left</span>
        </div>
      )}
    </div>
  );
};

export default RadialSlice;