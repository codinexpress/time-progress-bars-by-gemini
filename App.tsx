import React, { useState, useEffect, useCallback } from 'react';
import TabNavigation from './components/TabNavigation';
import Dashboard from './components/Dashboard';
import SettingsDisplay from './components/SettingsDisplay';
import CommentSection from './components/CommentSection';
import FeedbackSection from './components/FeedbackSection';
import AboutSection from './components/AboutSection';
import ShareModal from './components/ShareModal';
import { DEFAULT_PROGRESS_CONFIGS } from './config/progressConfig';
import {
  CommunitySubTab,
  CustomizeSubTab,
  NavTab,
  ProgressItemConfig,
  ScaleFilter,
  TimeUnitId,
} from './types';
import { useAppSettings } from './hooks/useAppSettings';
import { useFeedback } from './hooks/useFeedback';
import {
  buildDeepLinkParts,
  buildDeepLinkUrl,
  buildOgImageUrl,
  getRouteMeta,
  parseDeepLink,
} from './utils/deepLinks';
import { formatUtcOffsetString, resolveTimezoneOffset } from './utils/ogUtils';
import { syncBrowserUrl } from './utils/urlUtils';

const App: React.FC = () => {
  const {
    settings,
    updateSetting,
    updateColor,
    updateDecimalOverride,
    toggleUnitVisibility,
    toggleSectionVisibility,
    showAllCards,
    hideAllCards,
    showCategoryCards,
    resetColors,
    resetAllSettings,
  } = useAppSettings();

  const {
    visitorCount,
    feedbackData,
    isLoading: isLoadingFeedback,
    error: feedbackError,
    handleLikeToggle,
    handleRate,
  } = useFeedback();

  // Initialize unified deep-link state from current URL once
  const initialRoute = typeof window !== 'undefined'
    ? parseDeepLink(window.location.pathname, window.location.search)
    : parseDeepLink('/', '');

  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [customizeSubTab, setCustomizeSubTab] = useState<CustomizeSubTab>(initialRoute.customizeSubTab);
  const [communitySubTab, setCommunitySubTab] = useState<CommunitySubTab>(initialRoute.communitySubTab);
  const [selectedItemId, setSelectedItemId] = useState<TimeUnitId | null>(initialRoute.item);
  const [scaleFilter, setScaleFilter] = useState<ScaleFilter>(initialRoute.scale);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(initialRoute.focus);

  // Share sheet state
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareUnitOverride, setShareUnitOverride] = useState<ProgressItemConfig | null>(null);

  // Subtle toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Listen to browser Back / Forward (popstate)
  useEffect(() => {
    const handlePopState = () => {
      const next = parseDeepLink(window.location.pathname, window.location.search);
      setActiveTab(next.tab);
      setCustomizeSubTab(next.customizeSubTab);
      setCommunitySubTab(next.communitySubTab);
      setSelectedItemId(next.item);
      setScaleFilter(next.scale);
      setIsFocusMode(next.focus);
      if (next.mode) updateSetting('visualizationMode', next.mode);
      if (next.theme) updateSetting('theme', next.theme);
      if (next.tz) updateSetting('timezone', next.tz);
      if (next.weekStart !== null) updateSetting('weekStartDay', next.weekStart);
      if (next.birth) updateSetting('birthDate', next.birth);
      if (next.color && next.item) updateColor(next.item, next.color);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [updateSetting, updateColor]);

  // Build current canonical deep-link descriptor
  const activeColor = selectedItemId ? settings.customColors[selectedItemId] || null : null;
  const activeTzParam = settings.timezone !== 'auto' ? settings.timezone : null;

  // Single authoritative URL sync (push on intentional navigation)
  const pushOrReplaceRoute = useCallback(
    (push: boolean, overrides: Partial<{
      tab: NavTab;
      customizeSubTab: CustomizeSubTab;
      communitySubTab: CommunitySubTab;
      item: TimeUnitId | null;
      scale: ScaleFilter;
      focus: boolean;
    }> = {}) => {
      const tab = overrides.tab ?? activeTab;
      const item = overrides.item !== undefined ? overrides.item : selectedItemId;
      const parts = buildDeepLinkParts({
        tab,
        customizeSubTab: overrides.customizeSubTab ?? customizeSubTab,
        communitySubTab: overrides.communitySubTab ?? communitySubTab,
        item,
        scale: overrides.scale ?? scaleFilter,
        mode: settings.visualizationMode,
        theme: settings.theme,
        tz: activeTzParam,
        weekStart: settings.weekStartDay,
        birth: settings.birthDate,
        color: item ? settings.customColors[item] || null : null,
        focus: overrides.focus ?? isFocusMode,
      });
      syncBrowserUrl(parts.pathname, parts.search, push);
    },
    [
      activeTab,
      customizeSubTab,
      communitySubTab,
      selectedItemId,
      scaleFilter,
      isFocusMode,
      settings.visualizationMode,
      settings.theme,
      activeTzParam,
      settings.weekStartDay,
      settings.birthDate,
      settings.customColors,
    ],
  );

  // Sync URL whenever modifier settings change
  useEffect(() => {
    pushOrReplaceRoute(false);
  }, [pushOrReplaceRoute]);

  // Dynamically update document <title>, canonical, Open Graph, and Twitter Card meta tags
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const offsetMinutes = resolveTimezoneOffset(settings.timezone);
    const tzForOg = formatUtcOffsetString(offsetMinutes);

    const routeState = {
      tab: activeTab,
      customizeSubTab,
      communitySubTab,
      item: selectedItemId,
      scale: scaleFilter,
      mode: settings.visualizationMode,
      theme: settings.theme,
      tz: activeTzParam,
      weekStart: settings.weekStartDay,
      birth: settings.birthDate,
      color: activeColor,
      focus: isFocusMode,
      v: null,
    };

    const meta = getRouteMeta(
      { ...routeState, tz: tzForOg },
      Date.now(),
    );
    const canonicalUrl = buildDeepLinkUrl(routeState, origin);
    const ogImgUrl = buildOgImageUrl({ ...routeState, tz: tzForOg }, origin);

    document.title = meta.title;

    const setMeta = (selector: string, attr: string, value: string, createAttrs?: Record<string, string>) => {
      let el = document.querySelector(selector);
      if (!el && createAttrs) {
        el = document.createElement(createAttrs.tag || 'meta');
        Object.entries(createAttrs).forEach(([k, v]) => {
          if (k !== 'tag') el!.setAttribute(k, v);
        });
        document.head.appendChild(el);
      }
      if (el) el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', canonicalUrl, { tag: 'link', rel: 'canonical' });
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    setMeta('meta[property="og:image"]', 'content', ogImgUrl);
    setMeta('meta[property="og:image:secure_url"]', 'content', ogImgUrl);
    setMeta('meta[property="og:image:alt"]', 'content', meta.ogImageAlt);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta('meta[name="twitter:image"]', 'content', ogImgUrl);
    setMeta('meta[name="twitter:image:alt"]', 'content', meta.ogImageAlt);
  }, [
    activeTab,
    customizeSubTab,
    communitySubTab,
    selectedItemId,
    scaleFilter,
    isFocusMode,
    settings.visualizationMode,
    settings.theme,
    settings.timezone,
    settings.weekStartDay,
    settings.birthDate,
    activeColor,
    activeTzParam,
  ]);

  const handleTabChange = (nextTab: NavTab) => {
    setActiveTab(nextTab);
    if (nextTab !== 'overview') {
      setSelectedItemId(null);
      setIsFocusMode(false);
    }
    pushOrReplaceRoute(true, {
      tab: nextTab,
      item: nextTab === 'overview' ? selectedItemId : null,
      focus: nextTab === 'overview' ? isFocusMode : false,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCustomizeSubTabChange = (sub: CustomizeSubTab) => {
    setCustomizeSubTab(sub);
    pushOrReplaceRoute(true, { tab: 'customize', customizeSubTab: sub });
  };

  const handleCommunitySubTabChange = (sub: CommunitySubTab) => {
    setCommunitySubTab(sub);
    pushOrReplaceRoute(true, { tab: 'community', communitySubTab: sub });
  };

  const handleSelectItem = (unitId: TimeUnitId | null) => {
    setSelectedItemId(unitId);
    pushOrReplaceRoute(true, { tab: 'overview', item: unitId });
  };

  const handleScaleChange = (nextScale: ScaleFilter) => {
    setScaleFilter(nextScale);
    pushOrReplaceRoute(false, { tab: 'overview', scale: nextScale });
  };

  const handleOpenGlobalShare = () => {
    setShareUnitOverride(
      selectedItemId ? DEFAULT_PROGRESS_CONFIGS.find((c) => c.id === selectedItemId) || null : null,
    );
    setIsShareOpen(true);
  };

  const handleOpenUnitShare = (config: ProgressItemConfig) => {
    setShareUnitOverride(config);
    setIsShareOpen(true);
  };

  const handleResetAll = () => {
    resetAllSettings();
    setActiveTab('overview');
    setCustomizeSubTab('general');
    setCommunitySubTab('discussion');
    setSelectedItemId(null);
    setScaleFilter('all');
    setIsFocusMode(false);
    syncBrowserUrl('/', '', false);
    showToast('All settings reset to defaults');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] transition-colors duration-200 flex flex-col">
      {!isFocusMode && (
        <TabNavigation
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onShare={handleOpenGlobalShare}
        />
      )}

      {isFocusMode && (
        <div className="fixed top-4 right-4 z-50 pt-safe">
          <button
            type="button"
            onClick={() => {
              setIsFocusMode(false);
              pushOrReplaceRoute(false, { focus: false });
            }}
            className="min-h-[40px] px-4 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)]/85 backdrop-blur-md text-xs font-medium text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
          >
            Exit Focus
          </button>
        </div>
      )}

      <main
        className={`flex-1 w-full mx-auto transition-all ${
          isFocusMode
            ? 'max-w-[1600px] px-4 sm:px-8 py-12'
            : 'max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24 md:pb-12'
        }`}
      >
        <div key={activeTab} className="animate-fadeIn">
          {(activeTab === 'overview' || isFocusMode) && (
            <Dashboard
              settings={settings}
              isFocusMode={isFocusMode}
              selectedItemId={selectedItemId}
              scaleFilter={scaleFilter}
              onSelectItem={handleSelectItem}
              onScaleFilterChange={handleScaleChange}
              onModeChange={(mode) => updateSetting('visualizationMode', mode)}
              onThemeToggle={() => updateSetting('theme', settings.theme === 'dark' ? 'light' : 'dark')}
              onEnterFocus={() => {
                setIsFocusMode(true);
                pushOrReplaceRoute(false, { focus: true });
              }}
              onShare={handleOpenUnitShare}
              onToggleUnitVisibility={toggleUnitVisibility}
              onToggleSectionVisibility={toggleSectionVisibility}
              onShowAllCards={showAllCards}
              onHideAllCards={hideAllCards}
              onShowCategoryCards={showCategoryCards}
              onToast={showToast}
            />
          )}

          {!isFocusMode && activeTab === 'customize' && (
            <SettingsDisplay
              settings={settings}
              activeSubTab={customizeSubTab}
              onSubTabChange={handleCustomizeSubTabChange}
              onSettingChange={updateSetting}
              onColorChange={updateColor}
              onResetColors={() => {
                resetColors();
                showToast('Colors reset to defaults');
              }}
              onResetAllSettings={handleResetAll}
              onDecimalOverrideChange={updateDecimalOverride}
              onToggleUnitVisibility={toggleUnitVisibility}
              onToggleSectionVisibility={toggleSectionVisibility}
              onShowAllCards={showAllCards}
              onHideAllCards={hideAllCards}
              onShowCategoryCards={showCategoryCards}
            />
          )}

          {!isFocusMode && activeTab === 'community' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--fg)]">
                    Community
                  </h1>
                  <p className="text-sm text-[var(--fg-muted)] mt-1">
                    Reflections, likes, and ratings from visitors across time zones.
                  </p>
                </div>
                <div className="inline-flex items-center p-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] self-start sm:self-auto">
                  {(['discussion', 'ratings'] as CommunitySubTab[]).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => handleCommunitySubTabChange(sub)}
                      className={`px-4 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        communitySubTab === sub
                          ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                          : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                      }`}
                    >
                      {sub === 'discussion' ? 'Discussion' : 'Ratings & Likes'}
                    </button>
                  ))}
                </div>
              </div>

              {communitySubTab === 'discussion' ? (
                <CommentSection appTheme={settings.theme} />
              ) : (
                <FeedbackSection
                  feedbackData={feedbackData}
                  onLikeToggle={handleLikeToggle}
                  onRate={handleRate}
                  isLoading={isLoadingFeedback}
                  error={feedbackError}
                  appTheme={settings.theme}
                />
              )}
            </div>
          )}

          {!isFocusMode && activeTab === 'about' && (
            <AboutSection
              onExploreOverview={() => handleTabChange('overview')}
              onSelectScale={(scale) => {
                setActiveTab('overview');
                setScaleFilter(scale);
                pushOrReplaceRoute(true, { tab: 'overview', scale, item: null });
              }}
            />
          )}
        </div>
      </main>

      {!isFocusMode && (
        <footer className="hidden md:block border-t border-[var(--border)]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8 py-6 text-xs text-[var(--fg-subtle)]">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-[var(--fg-muted)]">Time Flux</span>
              <span aria-hidden="true">·</span>
              <span>15 live scales from milliseconds to lifetime</span>
            </div>
            <div className="flex items-center gap-3 tabular-nums font-mono">
              {visitorCount !== null && (
                <span>{visitorCount.toLocaleString()} visitors</span>
              )}
            </div>
          </div>
        </footer>
      )}

      {/* Intent-Aware Share Modal / Mobile Bottom Sheet */}
      {isShareOpen && (
        <ShareModal
          config={shareUnitOverride}
          settings={settings}
          routeContext={{
            tab: activeTab,
            customizeSubTab,
            communitySubTab,
            scale: scaleFilter,
            focus: isFocusMode,
          }}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
          onToast={showToast}
        />
      )}

      {/* Transient Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[110000] px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--fg)] text-xs font-medium shadow-xl whitespace-nowrap animate-fadeIn"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default App;
