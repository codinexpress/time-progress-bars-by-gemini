import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  AppSettings,
  CommunitySubTab,
  CustomizeSubTab,
  NavTab,
  ProgressItemConfig,
  ScaleFilter,
  ShareIntent,
} from '../types';
import {
  XMarkIcon,
  CopyIcon,
  CheckIcon,
  ExternalLinkIcon,
  ImageIcon,
  RefreshIcon,
  TwitterXIcon,
  FacebookIcon,
  WhatsAppIcon,
  TelegramIcon,
  LinkedInIcon,
  RedditIcon,
} from './Icons';
import {
  buildDeepLinkUrl,
  getRouteMeta,
} from '../utils/deepLinks';
import {
  getSocialShareLinks,
  getPlatformDebuggerLinks,
  resolveTimezoneOffset,
  getTimezoneDisplayName,
  formatUtcOffsetString,
  formatUtcOffsetLabel,
  generateCacheNonce,
} from '../utils/ogUtils';
import {
  generateSvgOgImage,
  svgToDataUrl,
  svgToPngBlob,
} from '../utils/svgOgGenerator';

interface ShareRouteContext {
  tab: NavTab;
  customizeSubTab: CustomizeSubTab;
  communitySubTab: CommunitySubTab;
  scale: ScaleFilter;
  focus: boolean;
}

interface ShareModalProps {
  config?: ProgressItemConfig | null;
  settings: AppSettings;
  routeContext?: ShareRouteContext;
  isOpen: boolean;
  onClose: () => void;
  onToast?: (message: string) => void;
}

const DEFAULT_ROUTE_CONTEXT: ShareRouteContext = {
  tab: 'overview',
  customizeSubTab: 'general',
  communitySubTab: 'discussion',
  scale: 'all',
  focus: false,
};

const ShareModal: React.FC<ShareModalProps> = ({
  config,
  settings,
  routeContext = DEFAULT_ROUTE_CONTEXT,
  isOpen,
  onClose,
  onToast,
}) => {
  const [intent, setIntent] = useState<ShareIntent>(() => (config ? 'unit' : 'exact'));
  const [copied, setCopied] = useState(false);
  const [imageCopied, setImageCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDebuggers, setShowDebuggers] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [shareNonce, setShareNonce] = useState(() => generateCacheNonce());

  // Reset intent whenever modal reopens for a new target
  useEffect(() => {
    if (isOpen) {
      setIntent(config ? 'unit' : 'exact');
      setShareNonce(generateCacheNonce());
    }
  }, [isOpen, config?.id]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleRefreshSnapshot = useCallback(() => {
    setIsRefreshing(true);
    setShareNonce(generateCacheNonce());
    setTimeout(() => setIsRefreshing(false), 260);
  }, []);

  const offsetMinutes = resolveTimezoneOffset(settings.timezone);
  const tzOffsetString = formatUtcOffsetString(offsetMinutes);
  const tzLabel = formatUtcOffsetLabel(offsetMinutes);
  const tzDisplayName = getTimezoneDisplayName(settings.timezone);

  const intentOptions = useMemo((): { id: ShareIntent; label: string }[] => {
    if (config) {
      return [
        { id: 'unit', label: `This metric` },
        { id: 'exact', label: 'Exact view' },
        { id: 'overview', label: 'Overview' },
      ];
    }
    if (
      routeContext.tab === 'overview' &&
      routeContext.scale === 'all' &&
      !routeContext.focus &&
      settings.visualizationMode === 'bars'
    ) {
      return [{ id: 'overview', label: 'Live overview' }];
    }
    return [
      { id: 'exact', label: 'Exact view' },
      { id: 'overview', label: 'Overview' },
    ];
  }, [config, routeContext, settings.visualizationMode]);

  // Build resolved deep-link state from selected share intent
  const resolvedState = useMemo(() => {
    if (intent === 'overview') {
      return {
        tab: 'overview' as NavTab,
        customizeSubTab: 'general' as CustomizeSubTab,
        communitySubTab: 'discussion' as CommunitySubTab,
        item: null,
        scale: 'all' as ScaleFilter,
        mode: 'bars' as const,
        theme: settings.theme,
        tz: tzOffsetString,
        weekStart: settings.weekStartDay,
        birth: settings.birthDate,
        color: null,
        focus: false,
        v: shareNonce,
      };
    }

    if (intent === 'unit' && config) {
      return {
        tab: 'overview' as NavTab,
        customizeSubTab: 'general' as CustomizeSubTab,
        communitySubTab: 'discussion' as CommunitySubTab,
        item: config.id,
        scale: 'all' as ScaleFilter,
        mode: settings.visualizationMode,
        theme: settings.theme,
        tz: tzOffsetString,
        weekStart: settings.weekStartDay,
        birth: settings.birthDate,
        color: settings.customColors[config.id] || null,
        focus: false,
        v: shareNonce,
      };
    }

    // Exact view (where the sharer currently is)
    const activeItem = routeContext.tab === 'overview' ? config?.id || null : null;
    return {
      tab: routeContext.tab,
      customizeSubTab: routeContext.customizeSubTab,
      communitySubTab: routeContext.communitySubTab,
      item: activeItem,
      scale: routeContext.scale,
      mode: settings.visualizationMode,
      theme: settings.theme,
      tz: tzOffsetString,
      weekStart: settings.weekStartDay,
      birth: settings.birthDate,
      color: activeItem ? settings.customColors[activeItem] || null : null,
      focus: routeContext.focus,
      v: shareNonce,
    };
  }, [intent, config, routeContext, settings, tzOffsetString, shareNonce]);

  const routeMeta = useMemo(() => {
    return getRouteMeta(resolvedState, Date.now());
  }, [resolvedState]);

  const subForOg =
    resolvedState.tab === 'customize'
      ? resolvedState.customizeSubTab
      : resolvedState.tab === 'community'
      ? resolvedState.communitySubTab
      : null;

  const clientSvgMarkup = useMemo(() => {
    if (!isOpen) return '';
    return generateSvgOgImage({
      item: resolvedState.item,
      tab: resolvedState.tab,
      sub: subForOg,
      scale: resolvedState.scale,
      mode: resolvedState.mode,
      tz: tzOffsetString,
      weekStart: resolvedState.weekStart,
      birth: resolvedState.birth,
      color: resolvedState.color,
      theme: resolvedState.theme,
      focus: resolvedState.focus,
      v: shareNonce,
    });
  }, [isOpen, resolvedState, subForOg, tzOffsetString, shareNonce]);

  const clientPreviewDataUrl = useMemo(() => {
    if (!clientSvgMarkup) return '';
    return svgToDataUrl(clientSvgMarkup);
  }, [clientSvgMarkup]);

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareableUrl = buildDeepLinkUrl(resolvedState, origin);
  const bgHexForPng = settings.theme === 'light' ? '#F8FAFC' : '#000000';

  const socialLinks = getSocialShareLinks({
    url: shareableUrl,
    title: routeMeta.title,
    text: routeMeta.description,
  });

  const debuggerLinks = getPlatformDebuggerLinks(shareableUrl);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      onToast?.('Share link copied');
      setTimeout(() => setCopied(false), 2400);
    } catch {
      onToast?.('Could not copy link');
    }
  };

  const handleCopyImage = async () => {
    try {
      if (typeof window === 'undefined' || !navigator.clipboard || !window.ClipboardItem) {
        throw new Error('Clipboard image copy unavailable');
      }
      const blob = await svgToPngBlob(clientSvgMarkup, 1200, 630, bgHexForPng);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setImageCopied(true);
      onToast?.('Preview image copied');
      setTimeout(() => setImageCopied(false), 2400);
    } catch {
      onToast?.('Image copy not supported in this browser');
    }
  };

  const handleDownloadPng = async () => {
    try {
      setIsDownloading(true);
      const blob = await svgToPngBlob(clientSvgMarkup, 1200, 630, bgHexForPng);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = resolvedState.item || (resolvedState.scale !== 'all' ? resolvedState.scale : resolvedState.tab);
      a.download = `timeflux-${slug}-${shareNonce}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast?.('Downloaded 1200×630 PNG');
    } catch {
      onToast?.('Failed to export PNG');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadSvg = () => {
    try {
      const blob = new Blob([clientSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const slug = resolvedState.item || (resolvedState.scale !== 'all' ? resolvedState.scale : resolvedState.tab);
      a.download = `timeflux-${slug}-${shareNonce}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast?.('Downloaded SVG card');
    } catch {
      onToast?.('Failed to export SVG');
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: routeMeta.title,
          text: routeMeta.description,
          url: shareableUrl,
        });
      } catch {
        // User dismissed share sheet
      }
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[100000] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share Time Flux"
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-xl max-h-[92vh] rounded-t-3xl md:rounded-2xl bg-[var(--surface)] border-t md:border border-[var(--border-strong)] text-[var(--fg)] shadow-2xl overflow-hidden flex flex-col animate-sheetUp md:animate-fadeIn pb-safe"
      >
        {/* Mobile sheet drag handle */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
          <div className="min-w-0 pr-3">
            <h3 className="font-display text-base font-semibold text-[var(--fg)] truncate">
              Share {resolvedState.item ? routeMeta.heading : 'Time Flux'}
            </h3>
            <p className="text-xs text-[var(--fg-subtle)] truncate mt-0.5">
              {routeMeta.intentLabel} · {tzLabel}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleRefreshSnapshot}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
              title="Refresh preview snapshot"
              aria-label="Refresh preview snapshot"
            >
              <RefreshIcon className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
              aria-label="Close share dialog"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Share Intent Selector */}
          {intentOptions.length > 1 && (
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[var(--fg-muted)]">What to share</span>
              <div
                className="inline-flex w-full p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
                role="tablist"
                aria-label="Share intent"
              >
                {intentOptions.map((opt) => {
                  const isActive = intent === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setIntent(opt.id)}
                      className={`flex-1 min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--surface-elevated)] text-[var(--fg)] border border-[var(--border-strong)]'
                          : 'text-[var(--fg-muted)] hover:text-[var(--fg)] border border-transparent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 1200×630 Live Card Preview */}
          <div className="space-y-2.5">
            <div className="relative rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[var(--bg)]">
              <img
                key={`${shareNonce}-${intent}`}
                src={clientPreviewDataUrl}
                alt={routeMeta.ogImageAlt}
                className="w-full h-auto aspect-[1.91/1] object-cover block"
                loading="eager"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={isDownloading}
                  className="min-h-[38px] px-3 rounded-lg bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] text-[var(--fg)] text-xs font-medium border border-[var(--border)] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{isDownloading ? 'Exporting...' : 'Save PNG'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="min-h-[38px] px-3 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)] text-xs font-medium border border-[var(--border)] transition-colors cursor-pointer"
                >
                  Save SVG
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyImage}
                className="min-h-[38px] px-3 rounded-lg bg-[var(--bg)] hover:bg-[var(--surface-elevated)] text-[var(--fg-muted)] hover:text-[var(--fg)] text-xs font-medium border border-[var(--border)] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                {imageCopied ? (
                  <>
                    <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied image</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-3.5 h-3.5" />
                    <span>Copy image</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Deep Link Input + Primary Copy CTA */}
          <div className="space-y-1.5">
            <label htmlFor="share-deep-link" className="block text-xs font-medium text-[var(--fg-muted)]">
              Deep link
            </label>
            <div className="flex items-center gap-2">
              <input
                id="share-deep-link"
                type="text"
                readOnly
                value={shareableUrl}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="flex-1 min-w-0 min-h-[42px] px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-mono text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] select-all"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  copied
                    ? 'bg-emerald-500 text-black'
                    : 'bg-[var(--accent)] text-[#000000] hover:opacity-90'
                }`}
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-4 h-4" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <CopyIcon className="w-4 h-4" />
                    <span>Copy link</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-[var(--fg-subtle)]">
              Timezone locked to {tzDisplayName}
            </p>
          </div>

          {/* Social Share Actions */}
          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--fg-muted)]">Share via</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <a
                href={socialLinks.x}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <TwitterXIcon className="w-3.5 h-3.5" />
                <span>X / Twitter</span>
              </a>
              <a
                href={socialLinks.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp</span>
              </a>
              <a
                href={socialLinks.telegram}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <TelegramIcon className="w-4 h-4 text-sky-400" />
                <span>Telegram</span>
              </a>
              <a
                href={socialLinks.facebook}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <FacebookIcon className="w-4 h-4 text-blue-500" />
                <span>Facebook</span>
              </a>
              <a
                href={socialLinks.reddit}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <RedditIcon className="w-4 h-4 text-orange-500" />
                <span>Reddit</span>
              </a>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                className="min-h-[42px] flex items-center justify-center gap-2 px-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--surface-elevated)] border border-[var(--border)] text-xs font-medium text-[var(--fg)] transition-colors"
              >
                <LinkedInIcon className="w-4 h-4 text-sky-500" />
                <span>LinkedIn</span>
              </a>
            </div>

            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full min-h-[42px] rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--fg)] hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                Open device share sheet
              </button>
            )}
          </div>

          {/* Collapsible Preview Debugger Links */}
          <div className="pt-2 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => setShowDebuggers((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs text-[var(--fg-subtle)] hover:text-[var(--fg)] transition-colors py-1 cursor-pointer"
            >
              <span>Link preview cache validators</span>
              <span className="text-[var(--accent)]">{showDebuggers ? 'Hide' : 'Show'}</span>
            </button>

            {showDebuggers && (
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
                <a
                  href={debuggerLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] flex items-center justify-between px-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  <span>Facebook</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={debuggerLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] flex items-center justify-between px-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={debuggerLinks.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] flex items-center justify-between px-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  <span>X Validator</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
                <a
                  href={debuggerLinks.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] flex items-center justify-between px-3 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  <span>Telegram Bot</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};

export default ShareModal;
