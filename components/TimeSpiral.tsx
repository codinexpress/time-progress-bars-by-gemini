import React, { useMemo } from 'react';
import { TimeSpiralProps } from '../types';

const generateSpiralPath = (
  a: number,
  b: number,
  rotations: number,
  pointsPerRotation: number,
  cx: number,
  cy: number,
): string => {
  let d = `M ${cx + a} ${cy}`;
  const total = rotations * pointsPerRotation;
  for (let i = 1; i <= total; i++) {
    const angle = (i / pointsPerRotation) * 2 * Math.PI;
    const r = a + (b * angle) / (2 * Math.PI);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    d += ` L ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
};

const TimeSpiral: React.FC<TimeSpiralProps> = ({
  label,
  percentage,
  details,
  icon,
  spiralColor = '#38bdf8',
  trackColor = '#27272a',
  mainValueColor,
  isMaximized = false,
  sizeClassName,
  decimalPlaces,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const spiralPath = useMemo(() => generateSpiralPath(3, 10.2, 4, 120, 50, 50), []);

  const totalLength = useMemo(() => {
    if (typeof document === 'undefined') return 580;
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', spiralPath);
    return el.getTotalLength();
  }, [spiralPath]);

  const dashOffset = totalLength * (1 - clamped / 100);
  const valueColor = mainValueColor || spiralColor;
  const containerSize = sizeClassName || (isMaximized ? 'w-60 h-60 sm:w-72 sm:h-72' : 'w-32 h-32 sm:w-36 sm:h-36');

  return (
    <div className={`${isMaximized ? 'w-full' : 'p-5'} flex flex-col items-center gap-4`}>
      <div className={`flex items-center gap-2 ${isMaximized ? '' : 'self-start pr-20'}`}>
        {icon && <span style={{ color: spiralColor }}>{icon}</span>}
        <span className={`font-display font-semibold text-[var(--fg)] ${isMaximized ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'}`}>
          {label}
        </span>
      </div>

      <div className={`relative ${containerSize}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <path d={spiralPath} stroke={trackColor} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path
            d={spiralPath}
            stroke={spiralColor}
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={totalLength}
            strokeDashoffset={dashOffset}
          />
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

export default TimeSpiral;
