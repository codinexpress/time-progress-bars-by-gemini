// Unified hybrid clean-path + query-parameter deep-link router & metadata generator.
// Pure module shared across client app, Vercel Edge middleware, api/og-html, and Vite dev server.

import type {
  CommunitySubTab,
  CustomizeSubTab,
  DeepLinkState,
  NavTab,
  ScaleFilter,
  Theme,
  TimeUnitId,
  VisualizationMode,
  WeekStartDay,
} from '../types';
import {
  DEFAULT_BIRTH_DATE,
  MODE_META,
  SECTION_META,
  TIME_UNITS_META,
  computeUnitSnapshot,
  isSectionId,
  isTimeUnitId,
  isValidBirthDate,
  isValidHexColor,
  parseUtcOffset,
} from './timeMath';

const VALID_MODES: readonly VisualizationMode[] = ['bars', 'orbits', 'pixels', 'spiral', 'hourglass', 'radialSlice'];
const CUSTOMIZE_SUBS: readonly CustomizeSubTab[] = ['general', 'visibility', 'colors', 'precision'];
const COMMUNITY_SUBS: readonly CommunitySubTab[] = ['discussion', 'ratings'];

export function isValidMode(value: string | null | undefined): value is VisualizationMode {
  if (!value) return false;
  return (VALID_MODES as readonly string[]).includes(value);
}

function normalizeModeShortcut(seg: string): VisualizationMode | null {
  const lower = seg.toLowerCase();
  if (lower === 'radial' || lower === 'radialslice') return 'radialSlice';
  if (isValidMode(lower)) return lower;
  return null;
}

export function createDefaultDeepLinkState(): DeepLinkState {
  return {
    tab: 'overview',
    customizeSubTab: 'general',
    communitySubTab: 'discussion',
    item: null,
    scale: 'all',
    mode: null,
    theme: null,
    tz: null,
    weekStart: null,
    birth: null,
    color: null,
    focus: false,
    v: null,
  };
}

/**
 * Parses both clean paths (/year, /scale/macro, /customize/colors, /community/ratings, /about, /orbits)
 * AND legacy/query params (?item=year, ?unit=day, ?tab=settings, ?mode=orbits, etc.)
 * into one deterministic DeepLinkState.
 */
export function parseDeepLink(pathname: string, search: string): DeepLinkState {
  const state = createDefaultDeepLinkState();
  const segments = pathname
    .split('/')
    .map((s) => decodeURIComponent(s).trim().toLowerCase())
    .filter(Boolean);

  // 1. Parse clean path segments
  if (segments.length > 0) {
    const first = segments[0];
    const second = segments[1] || '';

    if (first === 'overview' || first === 'visualizations' || first === 'home') {
      state.tab = 'overview';
      if (second && isTimeUnitId(second)) state.item = second;
    } else if (first === 'scale' && isSectionId(second)) {
      state.tab = 'overview';
      state.scale = second;
    } else if (first === 'customize' || first === 'settings' || first === 'colors') {
      state.tab = 'customize';
      if (first === 'colors') {
        state.customizeSubTab = 'colors';
      } else if ((CUSTOMIZE_SUBS as readonly string[]).includes(second)) {
        state.customizeSubTab = second as CustomizeSubTab;
      } else {
        state.customizeSubTab = 'general';
      }
    } else if (first === 'community' || first === 'comments' || first === 'feedback') {
      state.tab = 'community';
      if (first === 'feedback' || second === 'ratings' || second === 'feedback') {
        state.communitySubTab = 'ratings';
      } else {
        state.communitySubTab = 'discussion';
      }
    } else if (first === 'about') {
      state.tab = 'about';
    } else if (first === 'focus') {
      state.tab = 'overview';
      state.focus = true;
      if (second && isTimeUnitId(second)) state.item = second;
    } else if (isTimeUnitId(first)) {
      state.tab = 'overview';
      state.item = first;
      const modeShortcut = normalizeModeShortcut(second);
      if (modeShortcut) state.mode = modeShortcut;
    } else if (isSectionId(first)) {
      state.tab = 'overview';
      state.scale = first;
    } else {
      const modeShortcut = normalizeModeShortcut(first);
      if (modeShortcut) {
        state.tab = 'overview';
        state.mode = modeShortcut;
      }
    }
  }

  // 2. Overlay explicit query parameters (query params refine or override legacy URLs)
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const tabParam = params.get('tab')?.toLowerCase();
  if (tabParam) {
    if (tabParam === 'overview' || tabParam === 'visualizations') state.tab = 'overview';
    else if (tabParam === 'customize' || tabParam === 'settings') {
      state.tab = 'customize';
      const sub = params.get('section')?.toLowerCase() || params.get('sub')?.toLowerCase();
      if (sub && (CUSTOMIZE_SUBS as readonly string[]).includes(sub)) {
        state.customizeSubTab = sub as CustomizeSubTab;
      }
    } else if (tabParam === 'colors') {
      state.tab = 'customize';
      state.customizeSubTab = 'colors';
    } else if (tabParam === 'community' || tabParam === 'comments') {
      state.tab = 'community';
      state.communitySubTab = 'discussion';
    } else if (tabParam === 'feedback' || tabParam === 'ratings') {
      state.tab = 'community';
      state.communitySubTab = 'ratings';
    } else if (tabParam === 'about') {
      state.tab = 'about';
    }
  }

  const subParam = params.get('sub')?.toLowerCase();
  if (subParam) {
    if (state.tab === 'customize' && (CUSTOMIZE_SUBS as readonly string[]).includes(subParam)) {
      state.customizeSubTab = subParam as CustomizeSubTab;
    } else if (state.tab === 'community') {
      if (subParam === 'feedback' || subParam === 'ratings') state.communitySubTab = 'ratings';
      else if (subParam === 'comments' || subParam === 'discussion') state.communitySubTab = 'discussion';
    }
  }

  const itemParam = params.get('item') || params.get('unit') || params.get('card');
  if (itemParam && isTimeUnitId(itemParam)) {
    state.item = itemParam.toLowerCase() as TimeUnitId;
    state.tab = 'overview';
  }

  const scaleParam = params.get('scale')?.toLowerCase();
  if (scaleParam === 'all' || isSectionId(scaleParam)) {
    state.scale = scaleParam as ScaleFilter;
  }

  const modeParam = params.get('mode');
  const resolvedMode = modeParam ? normalizeModeShortcut(modeParam) : null;
  if (resolvedMode) {
    state.mode = resolvedMode;
  }

  const themeParam = params.get('theme')?.toLowerCase();
  if (themeParam === 'dark' || themeParam === 'light' || themeParam === 'amoled') {
    state.theme = themeParam === 'light' ? 'light' : 'dark';
  }

  const tzParam = params.get('tz') || params.get('offset') || params.get('tzOffset');
  if (tzParam) {
    state.tz = tzParam;
  }

  const weekStartParam = params.get('weekStart') || params.get('ws');
  if (weekStartParam === '0' || weekStartParam === '1') {
    state.weekStart = Number(weekStartParam) as WeekStartDay;
  }

  const birthParam = params.get('birth') || params.get('birthDate');
  const validBirth = isValidBirthDate(birthParam);
  if (validBirth) {
    state.birth = validBirth;
  }

  const colorParam = params.get('color');
  const validColor = isValidHexColor(colorParam);
  if (validColor) {
    state.color = validColor;
  }

  const focusParam = params.get('focus');
  if (focusParam === '1' || focusParam === 'true') {
    state.focus = true;
  } else if (focusParam === '0' || focusParam === 'false') {
    state.focus = false;
  }

  const vParam = params.get('v') || params.get('nonce');
  if (vParam) {
    state.v = vParam;
  }

  return state;
}

export interface BuildDeepLinkInput {
  tab?: NavTab;
  customizeSubTab?: CustomizeSubTab;
  communitySubTab?: CommunitySubTab;
  item?: TimeUnitId | null;
  scale?: ScaleFilter;
  mode?: VisualizationMode | null;
  theme?: Theme | null;
  tz?: string | null;
  weekStart?: WeekStartDay | null;
  birth?: string | null;
  color?: string | null;
  focus?: boolean;
  v?: string | null;
}

/**
 * Generates clean, canonical, human-readable paths + minimal query strings.
 */
export function buildDeepLinkParts(input: BuildDeepLinkInput): { pathname: string; search: string } {
  const tab = input.tab || 'overview';
  let pathname = '/';
  const params = new URLSearchParams();

  if (tab === 'overview') {
    if (input.item) {
      pathname = `/${input.item}`;
    } else if (input.scale && input.scale !== 'all') {
      pathname = `/scale/${input.scale}`;
    } else if (input.focus) {
      pathname = '/';
    }
    if (input.mode && input.mode !== 'bars') {
      params.set('mode', input.mode);
    }
    if (input.focus) {
      params.set('focus', '1');
    }
  } else if (tab === 'customize') {
    const sub = input.customizeSubTab || 'general';
    pathname = sub === 'general' ? '/customize' : `/customize/${sub}`;
  } else if (tab === 'community') {
    const sub = input.communitySubTab || 'discussion';
    pathname = sub === 'discussion' ? '/community' : `/community/${sub}`;
  } else if (tab === 'about') {
    pathname = '/about';
  }

  if (input.theme === 'light') {
    params.set('theme', 'light');
  }
  if (input.tz && input.tz !== 'auto') {
    params.set('tz', input.tz);
  }
  if (input.weekStart === 1 && (tab === 'overview' || input.item === 'week')) {
    params.set('weekStart', '1');
  }
  if (input.birth && input.birth !== DEFAULT_BIRTH_DATE && input.item === 'life') {
    params.set('birth', input.birth);
  }
  if (input.color && input.item) {
    const valid = isValidHexColor(input.color);
    if (valid && valid !== TIME_UNITS_META[input.item].baseColor.toLowerCase()) {
      params.set('color', valid.replace('#', ''));
    }
  }
  if (input.v) {
    params.set('v', input.v);
  }

  const qs = params.toString();
  return { pathname, search: qs ? `?${qs}` : '' };
}

export function buildDeepLinkUrl(input: BuildDeepLinkInput, origin = ''): string {
  const { pathname, search } = buildDeepLinkParts(input);
  const cleanOrigin = origin.replace(/\/$/, '');
  return `${cleanOrigin}${pathname}${search}`;
}

export function buildOgImageQuery(input: BuildDeepLinkInput & { t?: number | string | null }): string {
  const params = new URLSearchParams();
  if (input.item) params.set('item', input.item);
  if (input.tab && input.tab !== 'overview') params.set('tab', input.tab);
  if (input.tab === 'customize' && input.customizeSubTab && input.customizeSubTab !== 'general') {
    params.set('sub', input.customizeSubTab);
  }
  if (input.tab === 'community' && input.communitySubTab && input.communitySubTab !== 'discussion') {
    params.set('sub', input.communitySubTab);
  }
  if (!input.item && input.tab !== 'customize' && input.tab !== 'community' && input.tab !== 'about' && input.scale && input.scale !== 'all') {
    params.set('scale', input.scale);
  }
  if (input.mode && input.mode !== 'bars') params.set('mode', input.mode);
  if (input.theme === 'light') params.set('theme', 'light');
  if (input.tz && input.tz !== 'auto') params.set('tz', input.tz);
  if (input.weekStart === 1) params.set('weekStart', '1');
  if (input.birth && input.birth !== DEFAULT_BIRTH_DATE && input.item === 'life') {
    params.set('birth', input.birth);
  }
  if (input.color && input.item) {
    const valid = isValidHexColor(input.color);
    if (valid) params.set('color', valid.replace('#', ''));
  }
  if (input.focus) params.set('focus', '1');
  if (input.v) params.set('v', input.v);
  else if (input.t) params.set('t', String(input.t));
  return params.toString();
}

export function buildOgImageUrl(input: BuildDeepLinkInput & { t?: number | string | null }, origin = ''): string {
  const qs = buildOgImageQuery(input);
  const cleanOrigin = origin.replace(/\/$/, '');
  return `${cleanOrigin}/api/og${qs ? `?${qs}` : ''}`;
}

export interface RouteMeta {
  title: string;
  heading: string;
  description: string;
  intentLabel: string;
  accentColor: string;
  ogImageAlt: string;
}

export function getRouteMeta(state: DeepLinkState, timestampMs: number = Date.now()): RouteMeta {
  const offsetMinutes = parseUtcOffset(state.tz);
  const modeLabel = state.mode ? MODE_META[state.mode].label : 'Bars';

  if (state.item) {
    const snap = computeUnitSnapshot(state.item, timestampMs, {
      offsetMinutes,
      weekStartDay: state.weekStart ?? 0,
      birthDate: state.birth,
      customColor: state.color,
    });
    const pct = snap.percentage.toFixed(1);
    return {
      title: `${snap.title} (${pct}%) — Time Flux`,
      heading: snap.title,
      description: `${snap.title} is ${pct}% complete with ${snap.remaining} remaining. Viewing in ${modeLabel} mode on Time Flux.`,
      intentLabel: `${snap.sectionLabel} · ${modeLabel} view`,
      accentColor: snap.color,
      ogImageAlt: `${snap.title} showing ${pct}% complete on Time Flux`,
    };
  }

  if (state.tab === 'overview' && state.scale !== 'all') {
    const meta = SECTION_META[state.scale];
    return {
      title: `${meta.label} — Time Flux`,
      heading: meta.label,
      description: `${meta.description} Explore real-time progress in ${modeLabel} mode on Time Flux.`,
      intentLabel: `Filtered view · ${modeLabel} mode`,
      accentColor: meta.accent,
      ogImageAlt: `Time Flux ${meta.label} live dashboard`,
    };
  }

  if (state.tab === 'customize') {
    const subTitles: Record<CustomizeSubTab, { heading: string; desc: string }> = {
      general: {
        heading: 'Customize Time Flux',
        desc: 'Configure theme, timezone, week start day, refresh speed, and life progress baseline.',
      },
      visibility: {
        heading: 'Card Visibility Controls',
        desc: 'Choose which micro, cyclical, macro, and mega time metrics appear on your dashboard.',
      },
      colors: {
        heading: 'Palette & Accent Colors',
        desc: 'Personalize each time unit with custom high-contrast accents tuned for AMOLED displays.',
      },
      precision: {
        heading: 'Decimal Precision Controls',
        desc: 'Fine-tune global and per-unit decimal precision for live percentage readouts.',
      },
    };
    const sub = subTitles[state.customizeSubTab];
    return {
      title: `${sub.heading} — Time Flux`,
      heading: sub.heading,
      description: sub.desc,
      intentLabel: 'Workspace preferences',
      accentColor: '#38bdf8',
      ogImageAlt: `${sub.heading} on Time Flux`,
    };
  }

  if (state.tab === 'community') {
    if (state.communitySubTab === 'ratings') {
      return {
        title: 'Community Ratings — Time Flux',
        heading: 'Community Ratings',
        description: 'See community likes and star ratings for Time Flux, or share your own score.',
        intentLabel: 'Community feedback',
        accentColor: '#f472b6',
        ogImageAlt: 'Time Flux community likes and ratings',
      };
    }
    return {
      title: 'Community Discussion — Time Flux',
      heading: 'Community Discussion',
      description: 'Read reflections and share thoughts about time with fellow Time Flux visitors.',
      intentLabel: 'Community feed',
      accentColor: '#38bdf8',
      ogImageAlt: 'Time Flux community discussion feed',
    };
  }

  if (state.tab === 'about') {
    return {
      title: 'About Time Flux — Live Time Tracker',
      heading: 'About Time Flux',
      description: 'Learn how Time Flux visualizes time across 15 scales from milliseconds to a human lifetime.',
      intentLabel: 'Project overview',
      accentColor: '#38bdf8',
      ogImageAlt: 'About Time Flux real-time existence tracker',
    };
  }

  if (state.focus) {
    return {
      title: 'Focus Mode — Time Flux',
      heading: 'Ambient Focus Mode',
      description: 'Distraction-free AMOLED time tracker showing live progress across every horizon.',
      intentLabel: `Focus mode · ${modeLabel} view`,
      accentColor: '#38bdf8',
      ogImageAlt: 'Time Flux ambient focus dashboard',
    };
  }

  return {
    title: 'Time Flux — Real-Time Existence Tracker',
    heading: 'Time Flux',
    description: 'Track the flow of time across second, minute, hour, day, week, month, year, decade, century, and life on a crisp AMOLED dashboard.',
    intentLabel: `Live overview · ${modeLabel} view`,
    accentColor: '#38bdf8',
    ogImageAlt: 'Time Flux live multi-scale progress overview',
  };
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(value: string): string {
  return escapeHtmlAttr(value);
}
