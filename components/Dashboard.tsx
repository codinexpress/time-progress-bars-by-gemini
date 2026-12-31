import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import CurrentTimeDisplay from './CurrentTimeDisplay';
import VisualizationCard from './VisualizationCard';
import {
  AppSettings,
  ProgressItemConfig,
  ScaleFilter,
  SectionId,
  TimeUnitId,
  VisualizationMode,
} from '../types';
import { DEFAULT_PROGRESS_CONFIGS } from '../config/progressConfig';
import { SECTION_META, SECTION_ORDER, MODE_META } from '../utils/timeMath';
import { useTime } from '../hooks/useTime';
import {
  BarsIcon,
  OrbitIcon,
  PixelIcon,
  SpiralIcon,
  HourglassIcon,
  RadialSliceIcon,
  SunIcon,
  MoonIcon,
  EyeIcon,
  EyeSlashIcon,
  SlidersIcon,
  ShareIcon,
  ResetIcon,
  XMarkIcon,
  ExpandIcon,
} from './Icons';

interface DashboardProps {
  settings: AppSettings;
  isFocusMode: boolean;
  selectedItemId: TimeUnitId | null;
  scaleFilter: ScaleFilter;
  onSelectItem: (unitId: TimeUnitId | null) => void;
  onScaleFilterChange: (scale: ScaleFilter) => void;
  onModeChange: (mode: VisualizationMode) => void;
  onThemeToggle: () => void;
  onEnterFocus: () => void;
  onShare: (config: ProgressItemConfig) => void;
  onToggleUnitVisibility?: (unitId: TimeUnitId) => void;
  onToggleSectionVisibility?: (sectionId: SectionId) => void;
  onShowAllCards?: () => void;
  onHideAllCards?: () => void;
  onShowCategoryCards?: (sectionId: SectionId) => void;
  onToast?: (message: string) => void;
}

const MODE_OPTIONS: { id: VisualizationMode; Icon: React.FC<any> }[] = [
  { id: 'bars', Icon: BarsIcon },
  { id: 'orbits', Icon: OrbitIcon },
  { id: 'pixels', Icon: PixelIcon },
  { id: 'spiral', Icon: SpiralIcon },
  { id: 'hourglass', Icon: HourglassIcon },
  { id: 'radialSlice', Icon: RadialSliceIcon },
];

const SCALE_TABS: { id: ScaleFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'micro', label: 'Micro' },
  { id: 'cyclical', label: 'Cyclical' },
  { id: 'macro', label: 'Macro' },
  { id: 'mega', label: 'Mega' },
];

const GRID_LAYOUT_CLASSES: Record<VisualizationMode, string> = {
  bars: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  orbits: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  pixels: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  spiral: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  hourglass: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  radialSlice: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const Dashboard: React.FC<DashboardProps> = ({
  settings,
  isFocusMode,
  selectedItemId,
  scaleFilter,
  onSelectItem,
  onScaleFilterChange,
  onModeChange,
  onThemeToggle,
  onEnterFocus,
  onShare,
  onToggleUnitVisibility,
  onToggleSectionVisibility,
  onShowAllCards,
  onHideAllCards,
  onShowCategoryCards,
  onToast,
}) => {
  const currentTime = useTime(settings.updateIntervalMs, settings.timezone);
  const [isVisibilityDrawerOpen, setIsVisibilityDrawerOpen] = useState(false);
  const [cardToHideConfirm, setCardToHideConfirm] = useState<ProgressItemConfig | null>(null);

  const hiddenUnits = useMemo(() => settings.hiddenUnits || [], [settings.hiddenUnits]);
  const hiddenSections = useMemo(() => settings.hiddenSections || [], [settings.hiddenSections]);

  const groupedConfigs = useMemo(() => {
    const groups: Record<SectionId, ProgressItemConfig[]> = {
      micro: [],
      cyclical: [],
      macro: [],
      mega: [],
    };
    DEFAULT_PROGRESS_CONFIGS.forEach((config) => {
      groups[config.section].push(config);
    });
    return groups;
  }, []);

  const totalConfigsCount = DEFAULT_PROGRESS_CONFIGS.length;

  const visibleConfigsFlat = useMemo(() => {
    return DEFAULT_PROGRESS_CONFIGS.filter((c) => {
      if (hiddenSections.includes(c.section) || hiddenUnits.includes(c.id)) return false;
      if (scaleFilter !== 'all' && c.section !== scaleFilter) return false;
      return true;
    });
  }, [hiddenSections, hiddenUnits, scaleFilter]);

  const totalVisibleGlobalCount = useMemo(() => {
    return DEFAULT_PROGRESS_CONFIGS.filter(
      (c) => !hiddenSections.includes(c.section) && !hiddenUnits.includes(c.id),
    ).length;
  }, [hiddenSections, hiddenUnits]);

  const totalHiddenCount = totalConfigsCount - totalVisibleGlobalCount;

  const selectedConfig = useMemo(() => {
    if (!selectedItemId) return null;
    return DEFAULT_PROGRESS_CONFIGS.find((c) => c.id === selectedItemId) || null;
  }, [selectedItemId]);

  // Cycle previous / next metric in detail modal
  const cycleMetric = useCallback(
    (direction: -1 | 1) => {
      if (!selectedConfig) return;
      const pool = visibleConfigsFlat.length > 0 ? visibleConfigsFlat : [...DEFAULT_PROGRESS_CONFIGS];
      const idx = pool.findIndex((c) => c.id === selectedConfig.id);
      if (idx === -1) {
        onSelectItem(pool[0].id);
        return;
      }
      const nextIdx = (idx + direction + pool.length) % pool.length;
      onSelectItem(pool[nextIdx].id);
    },
    [selectedConfig, visibleConfigsFlat, onSelectItem],
  );

  // Close modals on Escape & allow ArrowLeft / ArrowRight cycling in detail view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (cardToHideConfirm) {
          setCardToHideConfirm(null);
        } else if (selectedItemId) {
          onSelectItem(null);
        }
      } else if (!isInput && selectedConfig && !cardToHideConfirm) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          cycleMetric(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          cycleMetric(-1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItemId, selectedConfig, cardToHideConfirm, onSelectItem, cycleMetric]);

  const handleCardHideClick = (unitId: TimeUnitId) => {
    const config = DEFAULT_PROGRESS_CONFIGS.find((c) => c.id === unitId);
    if (config) setCardToHideConfirm(config);
  };

  const handleConfirmHideCard = () => {
    if (cardToHideConfirm && onToggleUnitVisibility) {
      const label = cardToHideConfirm.label;
      const id = cardToHideConfirm.id;
      onToggleUnitVisibility(id);
      if (selectedItemId === id) {
        onSelectItem(null);
      }
      onToast?.(`Hidden ${label} — restore in Customize`);
    }
    setCardToHideConfirm(null);
  };

  const sectionsToRender = scaleFilter === 'all' ? SECTION_ORDER : [scaleFilter];

  const hasVisibleInCurrentScale = sectionsToRender.some((sec) => {
    if (hiddenSections.includes(sec)) return false;
    return groupedConfigs[sec].some((c) => !hiddenUnits.includes(c.id));
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      <CurrentTimeDisplay
        currentTime={currentTime}
        timezone={settings.timezone}
        visibleCount={totalVisibleGlobalCount}
        totalCount={totalConfigsCount}
      />

      {/* Compact Workspace Toolbar */}
      {!isFocusMode && (
        <div className="space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 border-b border-[var(--border)]">
            {/* Scale Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter time scales"
              className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1"
            >
              {SCALE_TABS.map((tab) => {
                const isActive = scaleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onScaleFilterChange(tab.id)}
                    className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface)] border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Mode Switcher + Quick Actions */}
            <div className="flex items-center justify-between lg:justify-end gap-2 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1">
              <div
                className="inline-flex items-center p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] shrink-0"
                role="group"
                aria-label="Visualization mode"
              >
                {MODE_OPTIONS.map(({ id, Icon }) => {
                  const isActive = settings.visualizationMode === id;
                  const meta = MODE_META[id];
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onModeChange(id)}
                      title={`${meta.label} view`}
                      aria-label={`${meta.label} view`}
                      aria-pressed={isActive}
                      className={`min-h-[34px] px-2.5 sm:px-3 rounded-lg flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                          : 'text-[var(--fg-subtle)] hover:text-[var(--fg)] border border-transparent'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">{meta.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsVisibilityDrawerOpen((prev) => !prev)}
                  title="Show or hide cards"
                  aria-label="Show or hide cards"
                  aria-expanded={isVisibilityDrawerOpen}
                  className={`min-w-[40px] min-h-[40px] px-2.5 rounded-lg border flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isVisibilityDrawerOpen
                      ? 'bg-[var(--surface-elevated)] text-[var(--accent)] border-[var(--border-strong)]'
                      : 'bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] border-[var(--border)]'
                  }`}
                >
                  <SlidersIcon className="w-4 h-4" />
                  {totalHiddenCount > 0 && (
                    <span className="font-mono tabular-nums text-[11px]">{totalHiddenCount}</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onThemeToggle}
                  title={`Switch to ${settings.theme === 'dark' ? 'light' : 'AMOLED dark'} theme`}
                  aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
                  className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {settings.theme === 'dark' ? (
                    <SunIcon className="w-4 h-4" />
                  ) : (
                    <MoonIcon className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onEnterFocus}
                  title="Enter distraction-free focus mode"
                  aria-label="Enter focus mode"
                  className="w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:text-[var(--fg)] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ExpandIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Inline Visibility Drawer */}
          {isVisibilityDrawerOpen && (
            <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-5 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--fg)]">
                    Dashboard Visibility
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)] mt-0.5 tabular-nums">
                    Showing {totalVisibleGlobalCount} of {totalConfigsCount} live metrics
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onShowAllCards && (
                    <button
                      type="button"
                      onClick={() => {
                        onShowAllCards();
                        onToast?.('All metrics restored');
                      }}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                    >
                      Show All
                    </button>
                  )}
                  {onHideAllCards && (
                    <button
                      type="button"
                      onClick={onHideAllCards}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] border border-[var(--border)] transition-colors cursor-pointer"
                    >
                      Hide All
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SECTION_ORDER.map((sectionId) => {
                  const meta = SECTION_META[sectionId];
                  const isSectionHidden = hiddenSections.includes(sectionId);
                  const configs = groupedConfigs[sectionId];
                  const visibleCount = configs.filter((c) => !hiddenUnits.includes(c.id)).length;

                  return (
                    <div
                      key={sectionId}
                      className={`p-3.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] space-y-3 ${
                        isSectionHidden ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: meta.accent }}
                          />
                          <span className="font-display text-xs font-semibold text-[var(--fg)] truncate">
                            {meta.label}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-[var(--fg-subtle)]">
                            {isSectionHidden ? 'hidden' : `${visibleCount}/${configs.length}`}
                          </span>
                        </div>
                        {onToggleSectionVisibility && (
                          <button
                            type="button"
                            onClick={() => onToggleSectionVisibility(sectionId)}
                            className="min-h-[32px] px-2.5 rounded-md text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {isSectionHidden ? 'Show group' : 'Hide group'}
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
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
                              className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                                isOff
                                  ? 'bg-[var(--surface)] border-[var(--border)] text-[var(--fg-subtle)] line-through'
                                  : 'bg-[var(--surface-elevated)] border-[var(--border-strong)] text-[var(--fg)] hover:border-[var(--accent)]'
                              }`}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: isOff ? 'var(--fg-subtle)' : accent }}
                              />
                              <span>{config.label}</span>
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
        </div>
      )}

      {/* Main Content Grids or Empty State */}
      {!hasVisibleInCurrentScale ? (
        <div className="py-16 px-6 text-center rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border-strong)] space-y-4">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] flex items-center justify-center text-[var(--fg-muted)]">
            <EyeSlashIcon className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display text-lg font-semibold text-[var(--fg)]">
              {scaleFilter === 'all'
                ? 'All metrics are hidden'
                : `No visible metrics in ${SECTION_META[scaleFilter].label}`}
            </h3>
            <p className="text-sm text-[var(--fg-muted)] max-w-md mx-auto">
              Restore hidden cards or switch back to another scale to keep tracking live time.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {scaleFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onScaleFilterChange('all')}
                className="min-h-[42px] px-4 rounded-xl text-xs font-semibold bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)] transition-colors cursor-pointer"
              >
                View All Scales
              </button>
            )}
            {onShowAllCards && (
              <button
                type="button"
                onClick={() => {
                  if (scaleFilter !== 'all' && onShowCategoryCards) {
                    onShowCategoryCards(scaleFilter);
                  } else {
                    onShowAllCards();
                  }
                  onToast?.('Metrics restored');
                }}
                className="min-h-[42px] px-4 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[#000000] hover:opacity-90 transition-opacity inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ResetIcon className="w-3.5 h-3.5" />
                <span>Restore Metrics</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {sectionsToRender.map((section) => {
            const isCategoryHidden = hiddenSections.includes(section);
            const configs = groupedConfigs[section];
            const visibleConfigs = configs.filter((c) => !hiddenUnits.includes(c.id));
            const hiddenCount = configs.length - visibleConfigs.length;

            if (isCategoryHidden || visibleConfigs.length === 0) return null;
            const meta = SECTION_META[section];

            return (
              <section key={section} aria-labelledby={`section-${section}`}>
                <div className="flex items-end justify-between gap-4 mb-4">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <h2
                        id={`section-${section}`}
                        className="font-display text-base sm:text-lg font-semibold tracking-tight text-[var(--fg)]"
                      >
                        {meta.label}
                      </h2>
                      <span className="text-xs font-mono tabular-nums text-[var(--fg-subtle)]">
                        {visibleConfigs.length}/{configs.length}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--fg-subtle)] mt-0.5 truncate hidden sm:block">
                      {meta.description}
                    </p>
                  </div>

                  {!isFocusMode && (
                    <div className="flex items-center gap-2 shrink-0">
                      {hiddenCount > 0 && onShowCategoryCards && (
                        <button
                          type="button"
                          onClick={() => onShowCategoryCards(section)}
                          className="min-h-[32px] px-2 text-xs font-medium text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <EyeIcon className="w-3.5 h-3.5" />
                          <span>Show {hiddenCount}</span>
                        </button>
                      )}
                      {onToggleSectionVisibility && scaleFilter === 'all' && (
                        <button
                          type="button"
                          onClick={() => onToggleSectionVisibility(section)}
                          className="min-h-[32px] px-2.5 rounded-lg text-xs font-medium text-[var(--fg-subtle)] hover:text-[var(--fg)] hover:bg-[var(--surface)] transition-colors inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          aria-label={`Hide ${meta.label}`}
                        >
                          <EyeSlashIcon className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Hide</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className={`grid gap-3.5 sm:gap-4 ${GRID_LAYOUT_CLASSES[settings.visualizationMode]}`}>
                  {visibleConfigs.map((config) => (
                    <VisualizationCard
                      key={config.id}
                      config={config}
                      currentTime={currentTime}
                      settings={settings}
                      onMaximize={onSelectItem}
                      onShare={onShare}
                      onHide={isFocusMode ? undefined : handleCardHideClick}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Hide Card Confirmation Modal */}
      {cardToHideConfirm &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
            onClick={() => setCardToHideConfirm(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="hide-dialog-title"
              className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--border-strong)] p-5 sm:p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-[var(--border)] bg-[var(--surface-elevated)]"
                    style={{
                      color: settings.customColors[cardToHideConfirm.id] || cardToHideConfirm.baseColor,
                    }}
                  >
                    {cardToHideConfirm.icon({ className: 'w-5 h-5' })}
                  </div>
                  <div className="min-w-0">
                    <h3
                      id="hide-dialog-title"
                      className="font-display text-base font-semibold text-[var(--fg)] truncate"
                    >
                      Hide {cardToHideConfirm.label}?
                    </h3>
                    <p className="text-xs text-[var(--fg-subtle)]">
                      {SECTION_META[cardToHideConfirm.section].label}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCardToHideConfirm(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-subtle)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] cursor-pointer"
                  aria-label="Cancel"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
                This card will be removed from your Overview grid. You can restore it anytime from the visibility menu or Customize tab.
              </p>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCardToHideConfirm(null)}
                  className="min-h-[40px] px-4 rounded-xl text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmHideCard}
                  className="min-h-[40px] px-4 rounded-xl text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-black transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <EyeSlashIcon className="w-3.5 h-3.5" />
                  <span>Hide Card</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Focused Detail Modal (Centered on Desktop, Bottom Sheet on Mobile) */}
      {selectedConfig &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-6 animate-fadeIn"
            onClick={() => onSelectItem(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedConfig.label} detail view`}
              className="w-full md:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-[var(--surface)] border-t md:border border-[var(--border-strong)] shadow-2xl flex flex-col animate-sheetUp md:animate-fadeIn pb-safe"
            >
              {/* Drag indicator for mobile */}
              <div className="md:hidden flex justify-center pt-2.5 pb-1">
                <span className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
              </div>

              {/* Detail Toolbar */}
              <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cycleMetric(-1)}
                    className="min-w-[36px] min-h-[36px] px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                    aria-label="Previous metric"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => cycleMetric(1)}
                    className="min-w-[36px] min-h-[36px] px-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
                    aria-label="Next metric"
                  >
                    Next
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onShare(selectedConfig)}
                    className="min-h-[36px] px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShareIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectItem(null)}
                    className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Close detail view"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Live Visualization Stage */}
              <div className="p-5 sm:p-8 flex-1 flex items-center justify-center">
                <VisualizationCard
                  config={selectedConfig}
                  currentTime={currentTime}
                  settings={settings}
                  isMaximized={true}
                  onClose={() => onSelectItem(null)}
                  onShare={onShare}
                />
              </div>

              {/* Inline Mode Switcher inside Detail View */}
              <div className="px-4 sm:px-6 py-3 border-t border-[var(--border)] bg-[var(--bg)]/60 flex items-center justify-between gap-3 overflow-x-auto">
                <span className="text-xs text-[var(--fg-subtle)] whitespace-nowrap shrink-0 hidden sm:inline">
                  View mode
                </span>
                <div className="inline-flex items-center gap-1 mx-auto sm:mx-0">
                  {MODE_OPTIONS.map(({ id, Icon }) => {
                    const isActive = settings.visualizationMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onModeChange(id)}
                        aria-pressed={isActive}
                        className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                            : 'text-[var(--fg-subtle)] hover:text-[var(--fg)] border border-transparent'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{MODE_META[id].shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default Dashboard;
