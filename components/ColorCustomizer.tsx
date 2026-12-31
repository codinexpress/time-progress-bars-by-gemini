import React from 'react';
import { ColorCustomizerProps } from '../types';
import { CURATED_COLOR_PRESETS } from '../config/progressConfig';
import { ResetIcon } from './Icons';

const ColorCustomizer: React.FC<ColorCustomizerProps> = ({
  progressConfigs,
  customColors,
  onColorChange,
  onResetColors,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">
            Metric Accent Colors
          </h2>
          <p className="text-xs text-[var(--fg-muted)] mt-0.5">
            Pick an AMOLED-tuned preset or choose any custom hex color for each unit.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetColors}
          className="min-h-[38px] px-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer whitespace-nowrap"
          aria-label="Reset all unit colors to default"
        >
          <ResetIcon className="w-3.5 h-3.5" />
          <span>Reset Colors</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {progressConfigs.map((config) => {
          const currentHex = (customColors[config.id] || config.baseColor).toLowerCase();
          const isCustom = Boolean(
            customColors[config.id] &&
              customColors[config.id]!.toLowerCase() !== config.baseColor.toLowerCase(),
          );

          return (
            <div
              key={config.id}
              className="p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`color-picker-${config.id}`}
                  className="flex items-center gap-2.5 min-w-0 cursor-pointer"
                >
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-[var(--border)] bg-[var(--surface)]"
                    style={{ color: currentHex }}
                  >
                    {config.icon({ className: 'w-4 h-4', color: currentHex })}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--fg)] truncate">
                      {config.label}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-[var(--fg-subtle)]">
                      {currentHex}
                      {isCustom ? ' · custom' : ''}
                    </div>
                  </div>
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() => onColorChange(config.id, config.baseColor)}
                      className="min-h-[32px] px-2 text-[11px] font-medium text-[var(--fg-subtle)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                      aria-label={`Reset ${config.label} color`}
                    >
                      Default
                    </button>
                  )}
                  <input
                    type="color"
                    id={`color-picker-${config.id}`}
                    value={currentHex}
                    onChange={(e) => onColorChange(config.id, e.target.value)}
                    className="w-9 h-9 rounded-lg border border-[var(--border-strong)] bg-transparent cursor-pointer p-0.5"
                    aria-label={`Select color for ${config.label}`}
                  />
                </div>
              </div>

              {/* Curated AMOLED preset swatches */}
              <div className="flex items-center flex-wrap gap-1.5 pt-1">
                {CURATED_COLOR_PRESETS.map((preset) => {
                  const isSelected = currentHex === preset.color.toLowerCase();
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => onColorChange(config.id, preset.color)}
                      title={`${preset.name} (${preset.color})`}
                      aria-label={`Set ${config.label} to ${preset.name}`}
                      aria-pressed={isSelected}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer border ${
                        isSelected
                          ? 'scale-110 border-[var(--fg)] ring-2 ring-[var(--accent)]/40'
                          : 'border-white/15 hover:scale-110'
                      }`}
                      style={{ backgroundColor: preset.color }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ColorCustomizer;
