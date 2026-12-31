import React from 'react';
import { CurrentTimeDisplayProps } from '../types';
import { getTimezoneDisplayName } from '../utils/ogUtils';

const CurrentTimeDisplay: React.FC<CurrentTimeDisplayProps> = ({
  currentTime,
  timezone = 'auto',
  visibleCount,
  totalCount,
}) => {
  const dateStr = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const tzLabel = getTimezoneDisplayName(timezone);

  return (
    <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-6 border-b border-[var(--border)]">
      <div>
        <div
          className="font-mono text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[var(--fg)] tabular-nums leading-none"
          aria-live="off"
        >
          {timeStr}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[var(--fg-muted)]">
          <span>{dateStr}</span>
          <span aria-hidden="true" className="text-[var(--fg-subtle)]">·</span>
          <span>{tzLabel}</span>
        </div>
      </div>

      {typeof visibleCount === 'number' && typeof totalCount === 'number' && (
        <div className="text-xs font-mono tabular-nums text-[var(--fg-subtle)] sm:text-right">
          {visibleCount} of {totalCount} horizons active
        </div>
      )}
    </section>
  );
};

export default CurrentTimeDisplay;