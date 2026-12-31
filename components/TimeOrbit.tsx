import React, { useRef } from 'react';
import { TimeOrbitProps } from '../types';

const TimeOrbit: React.FC<TimeOrbitProps> = ({
  label,
  percentage,
  details,
  icon,
  planetColor = '#38bdf8',
  orbitColor = '#27272a',
  mainValueColor,
  isMaximized = false,
  sizeClassName,
  decimalPlaces,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));

  // Track cumulative rotations via ref (avoids illegal setState during render)
  const trackerRef = useRef({ prev: clamped, rotations: 0 });
  const prev = trackerRef.current.prev;
  if (Math.abs(clamped - prev) > 0.001) {
    if (prev > 80 && clamped < 20) {
      trackerRef.current.rotations += 1;
    } else if (prev < 20 && clamped > 80) {
      trackerRef.current.rotations -= 1;
    }
    trackerRef.current.prev = clamped;
  }

  const angle = trackerRef.current.rotations * 360 + (clamped / 100) * 360;
  const radius = 40;
  const strokeWidth = 5;
  const center = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);
  const valueColor = mainValueColor || planetColor;
  const containerSize = sizeClassName || (isMaximized ? 'w-60 h-60 sm:w-72 sm:h-72' : 'w-32 h-32 sm:w-36 sm:h-36');

  return (
    <div className={`${isMaximized ? 'w-full' : 'p-5'} flex flex-col items-center gap-4`}>
      <div className={`flex items-center gap-2 ${isMaximized ? '' : 'self-start pr-20'}`}>
        {icon && <span style={{ color: planetColor }}>{icon}</span>}
        <span className={`font-display font-semibold text-[var(--fg)] ${isMaximized ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'}`}>
          {label}
        </span>
      </div>

      <div className={`relative ${containerSize}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx={center} cy={center} r={radius} stroke={orbitColor} strokeWidth={strokeWidth} fill="none" />
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke={planetColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
          <g transform={`translate(${center}, ${center})`}>
            <g style={{ transform: `rotate(${angle}deg)` }}>
              <circle cx={radius} cy={0} r={4.5} fill="var(--bg)" stroke={planetColor} strokeWidth={2.5} />
            </g>
          </g>
        </svg>
        <div
          className={`absolute inset-0 flex items-center justify-center font-mono font-semibold tabular-nums ${
            isMaximized ? 'text-3xl sm:text-5xl' : 'text-lg sm:text-xl'
          }`}
          style={{ color: valueColor }}
        >
          {clamped.toFixed(decimalPlaces)}%
        </div>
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

export default TimeOrbit;
