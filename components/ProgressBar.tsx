import React from 'react';
import { ProgressBarProps } from '../types';

const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  percentage,
  details,
  icon,
  barColor = '#38bdf8',
  showPercentageText = true,
  isMaximized = false,
  decimalPlaces,
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));

  if (isMaximized) {
    return (
      <div className="w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {icon && <span className="shrink-0" style={{ color: barColor }}>{icon}</span>}
            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--fg)] truncate">
                {label}
              </h2>
              {details?.period && (
                <p className="text-sm text-[var(--fg-muted)] mt-1">{details.period}</p>
              )}
            </div>
          </div>

          {showPercentageText && (
            <div
              className="font-mono text-5xl sm:text-6xl font-bold tabular-nums leading-none shrink-0"
              style={{ color: barColor }}
            >
              {clamped.toFixed(decimalPlaces)}
              <span className="text-2xl sm:text-3xl font-medium text-[var(--fg-muted)] ml-0.5">%</span>
            </div>
          )}
        </div>

        <div
          className="w-full h-4 sm:h-5 rounded-full overflow-hidden bg-[var(--track)]"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} progress`}
        >
          <div
            className="h-full rounded-full transition-[width] duration-150 ease-out"
            style={{ width: `${clamped}%`, backgroundColor: barColor }}
          />
        </div>

        {details && (
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--border)]">
            <div>
              <div className="text-xs text-[var(--fg-subtle)] mb-1">Elapsed</div>
              <div className="font-mono text-base sm:text-xl font-semibold text-[var(--fg)] tabular-nums truncate">
                {details.elapsed}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--fg-subtle)] mb-1">Remaining</div>
              <div className="font-mono text-base sm:text-xl font-semibold text-[var(--fg)] tabular-nums truncate">
                {details.remaining}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--fg-subtle)] mb-1">Still Ahead</div>
              <div
                className="font-mono text-base sm:text-xl font-semibold tabular-nums truncate"
                style={{ color: barColor }}
              >
                {(100 - clamped).toFixed(Math.min(decimalPlaces, 2))}%
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-5 flex flex-col justify-between h-full gap-4">
      <div className="flex items-start justify-between gap-3 pr-20">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && <span className="shrink-0 opacity-90" style={{ color: barColor }}>{icon}</span>}
          <span className="font-display text-sm sm:text-base font-semibold text-[var(--fg)] truncate">
            {label}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {showPercentageText && (
          <div
            className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight leading-none"
            style={{ color: barColor }}
          >
            {clamped.toFixed(decimalPlaces)}
            <span className="text-sm font-medium text-[var(--fg-muted)] ml-0.5">%</span>
          </div>
        )}

        <div
          className="w-full h-2 rounded-full overflow-hidden bg-[var(--track)]"
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label} progress`}
        >
          <div
            className="h-full rounded-full transition-[width] duration-150 ease-out"
            style={{ width: `${clamped}%`, backgroundColor: barColor }}
          />
        </div>
      </div>

      {details && (
        <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-1 text-xs">
          <div className="flex items-center justify-between gap-2 font-mono tabular-nums">
            <span className="text-[var(--fg-muted)] truncate">{details.elapsed}</span>
            <span className="text-[var(--fg-subtle)] shrink-0">{details.remaining} left</span>
          </div>
          <div className="text-[var(--fg-subtle)] truncate">{details.period}</div>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
