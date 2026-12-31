import React from 'react';
import { ScaleFilter, SectionId } from '../types';
import { SECTION_META, SECTION_ORDER, TIME_UNITS_META, TIME_UNIT_IDS } from '../utils/timeMath';
import { LockIcon } from './Icons';

interface AboutSectionProps {
  onExploreOverview: () => void;
  onSelectScale: (scale: ScaleFilter) => void;
}

const PIXEL_EXAMPLES = [
  { unit: 'Second', detail: '100 pixels · 10ms per pixel' },
  { unit: 'Minute', detail: '60 pixels · 1 second per pixel' },
  { unit: 'Hour', detail: '60 pixels · 1 minute per pixel' },
  { unit: 'Day', detail: '24 pixels · 1 hour per pixel' },
  { unit: 'Week', detail: '7 pixels · 1 day per pixel' },
  { unit: 'Year', detail: '364 pixels · ~1 day per pixel' },
];

const AboutSection: React.FC<AboutSectionProps> = ({
  onExploreOverview,
  onSelectScale,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-10">
      {/* Editorial Header */}
      <section className="space-y-4">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--fg)]">
          Perceive time across every horizon.
        </h1>
        <p className="text-sm sm:text-base text-[var(--fg-muted)] leading-relaxed max-w-2xl">
          Time Flux translates abstract clocks into calm, high-contrast visual progress — from a single resting heartbeat to the span of a century. Every link captures the exact view, scale, visualization mode, and timezone you share.
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExploreOverview}
            className="min-h-[42px] px-5 rounded-xl bg-[var(--accent)] text-[#000000] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            Open Live Overview
          </button>
          <span className="text-xs text-[var(--fg-subtle)]">
            Made by Ireneo &amp; team · Inspired by Progress Bar of the Year
          </span>
        </div>
      </section>

      {/* Interactive Scale Directory */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--fg)]">
          Four Time Horizons
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SECTION_ORDER.map((sectionId: SectionId) => {
            const meta = SECTION_META[sectionId];
            const units = TIME_UNIT_IDS.filter(
              (id) => TIME_UNITS_META[id].section === sectionId,
            );
            return (
              <button
                key={sectionId}
                type="button"
                onClick={() => onSelectScale(sectionId)}
                className="text-left p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] transition-colors space-y-2 cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: meta.accent }}
                    />
                    <span className="font-display text-sm font-semibold text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors">
                      {meta.label}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[var(--fg-subtle)]">
                    {units.length} metrics
                  </span>
                </div>
                <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                  {meta.description}
                </p>
                <p className="text-[11px] font-mono text-[var(--fg-subtle)] pt-1">
                  {units.map((u) => TIME_UNITS_META[u].label).join(' · ')}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Smart Pixel Guide */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">
            Smart Pixel Grid Scale
          </h2>
          <p className="text-xs text-[var(--fg-muted)] mt-1">
            In Pixels mode, each grid reshapes itself so every cell maps to a concrete unit of time.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-1">
          {PIXEL_EXAMPLES.map((row) => (
            <div
              key={row.unit}
              className="flex items-baseline justify-between gap-3 py-2 border-b border-[var(--border)] last:border-b-0 sm:last:border-b"
            >
              <span className="text-sm font-medium text-[var(--fg)]">{row.unit}</span>
              <span className="text-xs font-mono tabular-nums text-[var(--fg-subtle)]">
                {row.detail}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Storage Note */}
      <section className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-start gap-3">
        <LockIcon className="w-4 h-4 text-[var(--fg-subtle)] shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs text-[var(--fg-muted)] leading-relaxed">
          <h3 className="font-display text-sm font-semibold text-[var(--fg)]">
            Local Preferences &amp; Public Community Data
          </h3>
          <p>
            Your theme, custom colors, timezone, and birth date stay strictly inside your browser storage. The Community comments, likes, and ratings use a shared public key-value store for demonstration — never post private or sensitive information there.
          </p>
        </div>
      </section>
    </div>
  );
};

export default AboutSection;
