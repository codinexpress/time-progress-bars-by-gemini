import React, { useMemo } from 'react';
import { PixelGridProps } from '../types';

const PixelGrid: React.FC<PixelGridProps> = ({
  label,
  percentage,
  details,
  icon,
  pixelColor = '#38bdf8',
  emptyPixelColor = '#38bdf822',
  mainValueColor,
  gridRows = 8,
  gridCols = 10,
  isMaximized = false,
  decimalPlaces,
  legend,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const totalPixels = gridRows * gridCols;
  const filledPixels = Math.round((clamped / 100) * totalPixels);
  const valueColor = mainValueColor || pixelColor;

  const pixelSize = 10;
  const gap = 2.5;
  const width = gridCols * pixelSize + (gridCols - 1) * gap;
  const height = gridRows * pixelSize + (gridRows - 1) * gap;

  const pixels = useMemo(() => {
    const rects = [];
    for (let i = 0; i < totalPixels; i++) {
      const row = Math.floor(i / gridCols);
      const col = i % gridCols;
      rects.push(
        <rect
          key={i}
          x={col * (pixelSize + gap)}
          y={row * (pixelSize + gap)}
          width={pixelSize}
          height={pixelSize}
          rx={2}
          fill={i < filledPixels ? pixelColor : emptyPixelColor}
        />,
      );
    }
    return rects;
  }, [totalPixels, filledPixels, gridCols, pixelColor, emptyPixelColor]);

  return (
    <div className={`${isMaximized ? 'w-full' : 'p-5'} flex flex-col items-center gap-4`}>
      <div className={`flex items-center gap-2 ${isMaximized ? '' : 'self-start pr-20'}`}>
        {icon && <span style={{ color: pixelColor }}>{icon}</span>}
        <span className={`font-display font-semibold text-[var(--fg)] ${isMaximized ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'}`}>
          {label}
        </span>
      </div>

      <div className={`w-full flex flex-col items-center ${isMaximized ? 'max-w-lg' : 'max-w-[240px]'}`}>
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[150px] sm:max-h-[180px]">
          {pixels}
        </svg>
        {legend && (
          <p className="mt-2.5 text-xs text-[var(--fg-subtle)] text-center">{legend}</p>
        )}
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

export default PixelGrid;
