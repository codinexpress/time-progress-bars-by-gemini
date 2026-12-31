import React, { useId } from 'react';
import { HourglassProps } from '../types';

const Hourglass: React.FC<HourglassProps> = ({
  label,
  percentage,
  details,
  icon,
  sandColor = '#fbbf24',
  frameColor = '#3f3f46',
  mainValueColor,
  isMaximized = false,
  decimalPlaces,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const uid = useId().replace(/:/g, '');
  const maskTop = `hgTop-${uid}`;
  const maskBot = `hgBot-${uid}`;

  const viewW = 100;
  const viewH = 140;
  const neckY = viewH / 2;
  const pad = 8;
  const innerWidth = viewW - pad * 2; // Fixed: full bulb width (84px) with zero clipping gap
  const neckHalf = 4;
  const bulbHeight = neckY - pad;

  const topRemaining = 1 - clamped / 100;
  const topFillH = bulbHeight * topRemaining;
  const topSandY = neckY - topFillH;

  const botFillH = bulbHeight * (clamped / 100);
  const botSandY = viewH - pad - botFillH;

  const topBulbPath = `M${pad},${pad} L${viewW - pad},${pad} L${viewW / 2 + neckHalf},${neckY} L${viewW / 2 - neckHalf},${neckY} Z`;
  const botBulbPath = `M${viewW / 2 - neckHalf},${neckY} L${viewW / 2 + neckHalf},${neckY} L${viewW - pad},${viewH - pad} L${pad},${viewH - pad} Z`;

  const valueColor = mainValueColor || sandColor;

  return (
    <div className={`${isMaximized ? 'w-full' : 'p-5'} flex flex-col items-center gap-4`}>
      <div className={`flex items-center gap-2 ${isMaximized ? '' : 'self-start pr-20'}`}>
        {icon && <span style={{ color: sandColor }}>{icon}</span>}
        <span className={`font-display font-semibold text-[var(--fg)] ${isMaximized ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'}`}>
          {label}
        </span>
      </div>

      <div className={isMaximized ? 'w-44 h-64 sm:w-52 sm:h-72' : 'w-20 h-28'}>
        <svg viewBox={`0 0 ${viewW} ${viewH}`} className="w-full h-full">
          <defs>
            <clipPath id={maskTop}>
              <path d={topBulbPath} />
            </clipPath>
            <clipPath id={maskBot}>
              <path d={botBulbPath} />
            </clipPath>
          </defs>

          <rect x={pad} y={topSandY} width={innerWidth} height={topFillH} fill={sandColor} clipPath={`url(#${maskTop})`} />
          <rect x={pad} y={botSandY} width={innerWidth} height={botFillH} fill={sandColor} clipPath={`url(#${maskBot})`} />

          <path d={topBulbPath} stroke={frameColor} strokeWidth="2.5" strokeLinejoin="round" fill="none" />
          <path d={botBulbPath} stroke={frameColor} strokeWidth="2.5" strokeLinejoin="round" fill="none" />
          <line x1={pad - 3} y1={pad} x2={viewW - pad + 3} y2={pad} stroke={frameColor} strokeWidth="3.5" strokeLinecap="round" />
          <line x1={pad - 3} y1={viewH - pad} x2={viewW - pad + 3} y2={viewH - pad} stroke={frameColor} strokeWidth="3.5" strokeLinecap="round" />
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

export default Hourglass;
