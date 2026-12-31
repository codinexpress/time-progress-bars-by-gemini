import React, { useState } from 'react';
import {
  CustomizeSubTab,
  SettingsProps,
  VisualizationMode,
  WeekStartDay,
} from '../types';
import {
  SunIcon,
  MoonIcon,
  BarsIcon,
  OrbitIcon,
  PixelIcon,
  SpiralIcon,
  HourglassIcon,
  RadialSliceIcon,
  ResetIcon,
  EyeSlashIcon,
} from './Icons';
import ColorCustomizer from './ColorCustomizer';
import { DEFAULT_PROGRESS_CONFIGS } from '../config/progressConfig';
import { MODE_META, SECTION_META, SECTION_ORDER } from '../utils/timeMath';
import {
  TIMEZONE_PRESETS,
  getTimezoneDisplayName,
  getAdjustedTime,
} from '../utils/ogUtils';

const SUB_TABS: { id: CustomizeSubTab; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'visibility', label: 'Visibility' },
  { id: 'colors', label: 'Colors' },
  { id: 'precision', label: 'Precision' },
];

const VIZ_OPTIONS: { mode: VisualizationMode; Icon: React.FC<any> }[] = [
  { mode: 'bars', Icon: BarsIcon },
  { mode: 'orbits', Icon: OrbitIcon },
  { mode: 'pixels', Icon: PixelIcon },
  { mode: 'spiral', Icon: SpiralIcon },
  { mode: 'hourglass', Icon: HourglassIcon },
  { mode: 'radialSlice', Icon: RadialSliceIcon },
];

const INTERVAL_OPTIONS = [
  { value: 16, label: '60 fps (16ms)' },
  { value: 50, label: 'Smooth (50ms)' },
  { value: 100, label: 'Balanced (100ms)' },
  { value: 250, label: 'Efficient (250ms)' },
  { value: 1000, label: 'Low power (1000ms)' },
];

const SettingsDisplay: React.FC<SettingsProps> = ({
  settings,
  activeSubTab,
  onSubTabChange,
  onSettingChange,
  onColorChange,
  onResetColors,
  onResetAllSettings,
  onDecimalOverrideChange,
  onToggleUnitVisibility,
  onToggleSectionVisibility,
  onShowAllCards,
  onHideAllCards,
  onShowCategoryCards,
}) => {
  const [localSubTab, setLocalSubTab] = useState<CustomizeSubTab>('general');
  const [confirmReset, setConfirmReset] = useState(false);

  const currentTab = activeSubTab ?? localSubTab;
  const setTab = (next: CustomizeSubTab) => {
    setLocalSubTab(next);
    onSubTabChange?.(next);
  };

  const currentTzDisplay = getTimezoneDisplayName(settings.timezone);
  const currentTimeInTz = getAdjustedTime(new Date(), settings.timezone);
  const timeFormatted = currentTimeInTz.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const hiddenUnits = settings.hiddenUnits || [];
  const hiddenSections = settings.hiddenSections || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header + Segmented Sub-tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fg)]">
            Customize
          </h1>
          <p className="text-sm text-[var(--fg-muted)] mt-1">
            Personalize appearance, timezone, visible metrics, colors, and readout precision.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Customization sections"
          className="flex items-center p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] overflow-x-auto self-start sm:self-auto max-w-full"
        >
          {SUB_TABS.map((sub) => {
            const isActive = currentTab === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(sub.id)}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                    : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                }`}
              >
                {sub.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Panel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
        {/* GENERAL TAB */}
        {currentTab === 'general' && (
          <div className="space-y-6 divide-y divide-[var(--border)]">
            {/* Theme */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--fg)]">Appearance</h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Pure #000000 AMOLED dark canvas or crisp light surface.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => onSettingChange('theme', 'dark')}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                  }`}
                >
                  <MoonIcon className="w-3.5 h-3.5" />
                  <span>AMOLED Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSettingChange('theme', 'light')}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                      : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                  }`}
                >
                  <SunIcon className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
              </div>
            </div>

            {/* Visualization Mode */}
            <div className="pt-6 space-y-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--fg)]">
                  Visualization Style
                </h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Applies to your live dashboard and generated share previews.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {VIZ_OPTIONS.map(({ mode, Icon }) => {
                  const isActive = settings.visualizationMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onSettingChange('visualizationMode', mode)}
                      aria-pressed={isActive}
                      className={`min-h-[46px] px-3 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border-[var(--accent)]'
                          : 'bg-[var(--bg)] text-[var(--fg-muted)] border-[var(--border)] hover:text-[var(--fg)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="whitespace-nowrap">{MODE_META[mode].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timezone */}
            <div className="pt-6 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label
                    htmlFor="timezoneSelect"
                    className="font-display text-sm font-semibold text-[var(--fg)] block"
                  >
                    Timezone
                  </label>
                  <p className="text-xs text-[var(--fg-muted)] mt-0.5 font-mono tabular-nums">
                    {currentTzDisplay} · {timeFormatted}
                  </p>
                </div>
                {settings.timezone !== 'auto' && (
                  <button
                    type="button"
                    onClick={() => onSettingChange('timezone', 'auto')}
                    className="min-h-[34px] px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] self-start sm:self-auto cursor-pointer"
                  >
                    Use Local
                  </button>
                )}
              </div>
              <select
                id="timezoneSelect"
                value={settings.timezone || 'auto'}
                onChange={(e) => onSettingChange('timezone', e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
              >
                {TIMEZONE_PRESETS.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Week Start Day */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--fg)]">
                  Week Starts On
                </h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Adjusts the Week progress calculation and share cards.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)] self-start sm:self-auto">
                {(['Sunday', 'Monday'] as const).map((label, idx) => {
                  const isActive = settings.weekStartDay === idx;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => onSettingChange('weekStartDay', idx as WeekStartDay)}
                      className={`min-h-[36px] px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                          : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Update Speed */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="updateIntervalSelect"
                  className="font-display text-sm font-semibold text-[var(--fg)] block"
                >
                  Refresh Cadence
                </label>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Faster updates give smoother millisecond sweeps; slower saves battery.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <select
                  id="updateIntervalSelect"
                  value={
                    INTERVAL_OPTIONS.some((o) => o.value === settings.updateIntervalMs)
                      ? settings.updateIntervalMs
                      : 'custom'
                  }
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (!isNaN(v)) onSettingChange('updateIntervalMs', v);
                  }}
                  className="min-h-[40px] px-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] cursor-pointer"
                >
                  {INTERVAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                  {!INTERVAL_OPTIONS.some((o) => o.value === settings.updateIntervalMs) && (
                    <option value="custom">Custom</option>
                  )}
                </select>
                <div className="flex items-center min-h-[40px] px-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  <input
                    type="number"
                    min={10}
                    max={5000}
                    value={settings.updateIntervalMs}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val >= 10) {
                        onSettingChange('updateIntervalMs', val);
                      }
                    }}
                    aria-label="Custom refresh interval in milliseconds"
                    className="w-14 bg-transparent text-xs font-mono tabular-nums text-[var(--fg)] text-right focus:outline-none"
                  />
                  <span className="text-[11px] font-mono text-[var(--fg-subtle)] ml-1">ms</span>
                </div>
              </div>
            </div>

            {/* Birth Date */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label
                  htmlFor="birthDateInput"
                  className="font-display text-sm font-semibold text-[var(--fg)] block"
                >
                  Birth Date
                </label>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Powers the Life Progress card (72-year baseline). Stored locally.
                </p>
              </div>
              <input
                type="date"
                id="birthDateInput"
                value={settings.birthDate}
                onChange={(e) => onSettingChange('birthDate', e.target.value)}
                className="min-h-[42px] px-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-mono text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] self-start sm:self-auto"
              />
            </div>

            {/* Reset All */}
            <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--fg)]">
                  Reset Workspace
                </h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Restore default theme, colors, precision, and card visibility.
                </p>
              </div>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[40px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-rose-400 hover:border-rose-500/40 transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <ResetIcon className="w-3.5 h-3.5" />
                  <span>Reset All Settings</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[38px] px-3 rounded-lg text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReset(false);
                      onResetAllSettings();
                    }}
                    className="min-h-[38px] px-3.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VISIBILITY TAB */}
        {currentTab === 'visibility' && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--fg)]">
                  Card &amp; Scale Visibility
                </h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Toggle individual units or entire time scales to keep your overview focused.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onShowAllCards && (
                  <button
                    type="button"
                    onClick={onShowAllCards}
                    className="min-h-[36px] px-3 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                  >
                    Show All
                  </button>
                )}
                {onHideAllCards && (
                  <button
                    type="button"
                    onClick={onHideAllCards}
                    className="min-h-[36px] px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                  >
                    Hide All
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {SECTION_ORDER.map((sectionId) => {
                const meta = SECTION_META[sectionId];
                const configs = DEFAULT_PROGRESS_CONFIGS.filter((c) => c.section === sectionId);
                const isSectionHidden = hiddenSections.includes(sectionId);
                const visibleUnitsCount = configs.filter((c) => !hiddenUnits.includes(c.id)).length;

                return (
                  <div
                    key={sectionId}
                    className={`p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-3 ${
                      isSectionHidden ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.accent }}
                        />
                        <span className="font-display text-sm font-semibold text-[var(--fg)] truncate">
                          {meta.label}
                        </span>
                        <span className="text-xs font-mono tabular-nums text-[var(--fg-subtle)]">
                          {isSectionHidden ? 'hidden' : `${visibleUnitsCount}/${configs.length}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {onShowCategoryCards &&
                          !isSectionHidden &&
                          visibleUnitsCount < configs.length && (
                            <button
                              type="button"
                              onClick={() => onShowCategoryCards(sectionId)}
                              className="min-h-[32px] px-2 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                            >
                              Show all
                            </button>
                          )}
                        {onToggleSectionVisibility && (
                          <button
                            type="button"
                            onClick={() => onToggleSectionVisibility(sectionId)}
                            className="min-h-[34px] px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                          >
                            {isSectionHidden ? 'Show group' : 'Hide group'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {configs.map((config) => {
                        const isUnitHidden = hiddenUnits.includes(config.id);
                        const isOff = isSectionHidden || isUnitHidden;
                        const accent = settings.customColors[config.id] || config.baseColor;

                        return (
                          <button
                            key={config.id}
                            type="button"
                            disabled={isSectionHidden}
                            onClick={() => onToggleUnitVisibility?.(config.id)}
                            className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                              isOff
                                ? 'bg-[var(--surface)] border-[var(--border)] text-[var(--fg-subtle)]'
                                : 'bg-[var(--surface-elevated)] border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)]'
                            }`}
                          >
                            <span className={`truncate ${isOff ? 'line-through' : ''}`}>
                              {config.label}
                            </span>
                            {isUnitHidden && !isSectionHidden ? (
                              <EyeSlashIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            ) : (
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: isOff ? 'var(--border-strong)' : accent }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* COLORS TAB */}
        {currentTab === 'colors' && (
          <ColorCustomizer
            progressConfigs={DEFAULT_PROGRESS_CONFIGS}
            customColors={settings.customColors}
            onColorChange={onColorChange}
            onResetColors={onResetColors}
          />
        )}

        {/* PRECISION TAB */}
        {currentTab === 'precision' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border)]">
              <div>
                <h2 className="font-display text-base font-semibold text-[var(--fg)]">
                  Global Decimal Precision
                </h2>
                <p className="text-xs text-[var(--fg-muted)] mt-0.5">
                  Default digits after the decimal point across all metrics.
                </p>
              </div>
              <div className="flex items-center gap-3 self-start sm:self-auto">
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={Math.min(10, settings.globalDecimalPlaces)}
                  onChange={(e) =>
                    onSettingChange('globalDecimalPlaces', parseInt(e.target.value, 10))
                  }
                  aria-label="Global decimal places slider"
                  className="w-32 sm:w-40 accent-[#38bdf8] cursor-pointer"
                />
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={settings.globalDecimalPlaces}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      onSettingChange('globalDecimalPlaces', Math.max(0, Math.min(12, val)));
                    }
                  }}
                  aria-label="Global decimal places value"
                  className="w-14 min-h-[38px] text-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] text-sm font-mono tabular-nums text-[var(--fg)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[var(--fg)]">
                  Per-Unit Overrides
                </h3>
                <span className="text-xs text-[var(--fg-subtle)]">
                  Leave empty to inherit global ({settings.globalDecimalPlaces})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {DEFAULT_PROGRESS_CONFIGS.map((config) => {
                  const overrideVal = settings.decimalPlaceOverrides[config.id];
                  const hasOverride = overrideVal !== undefined;
                  const accent = settings.customColors[config.id] || config.baseColor;

                  return (
                    <div
                      key={config.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
                    >
                      <label
                        htmlFor={`decimal-${config.id}`}
                        className="flex items-center gap-2 text-xs font-medium text-[var(--fg)] min-w-0 truncate"
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: accent }}
                        />
                        <span className="truncate">{config.label}</span>
                      </label>
                      <input
                        id={`decimal-${config.id}`}
                        type="number"
                        min={0}
                        max={12}
                        placeholder={String(settings.globalDecimalPlaces)}
                        value={hasOverride ? overrideVal : ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          onDecimalOverrideChange(
                            config.id,
                            raw === '' ? null : Math.max(0, Math.min(12, parseInt(raw, 10) || 0)),
                          );
                        }}
                        className={`w-14 min-h-[34px] text-center text-xs font-mono tabular-nums rounded-lg border focus:outline-none focus:border-[var(--accent)] ${
                          hasOverride
                            ? 'border-[var(--accent)] bg-[var(--surface-elevated)] text-[var(--accent)] font-semibold'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsDisplay;
