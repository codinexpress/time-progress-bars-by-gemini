// Unified SVG Open Graph generator for local dev middleware & client-side instant preview/export.
// Driven 100% by utils/timeMath.ts & utils/deepLinks.ts so numbers, intent, colors, and themes always match.

import type { CommunitySubTab, CustomizeSubTab, NavTab, ScaleFilter, Theme, TimeUnitId, VisualizationMode, WeekStartDay } from '../types';
import {
  SECTION_META,
  computeScaleSnapshots,
  computeUnitSnapshot,
  formatLocalDateTimeHeader,
  isTimeUnitId,
  parseUtcOffset,
} from './timeMath';
import { createDefaultDeepLinkState, escapeXml, getRouteMeta } from './deepLinks';

export function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

export async function svgToPngBlob(svgString: string, width = 1200, height = 630, bgColor = '#000000'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context unavailable'));
        return;
      }
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to generate PNG Blob'));
      }, 'image/png');
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };

    img.src = url;
  });
}

export interface OgRenderParams {
  item?: string | null;
  tab?: NavTab | string | null;
  sub?: CustomizeSubTab | CommunitySubTab | string | null;
  scale?: ScaleFilter | string | null;
  mode?: VisualizationMode | string | null;
  tz?: string | number | null;
  weekStart?: WeekStartDay | string | number | null;
  birth?: string | null;
  color?: string | null;
  theme?: Theme | string | null;
  focus?: boolean;
  v?: string | null;
  t?: number | string | null;
}

function getPalette(theme: 'dark' | 'light') {
  if (theme === 'light') {
    return {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      surfaceSubtle: '#F1F5F9',
      border: 'rgba(15, 23, 42, 0.09)',
      borderStrong: 'rgba(15, 23, 42, 0.14)',
      text: '#09090B',
      textMuted: '#52525B',
      textSubtle: '#71717A',
      track: '#E2E8F0',
      divider: 'rgba(15, 23, 42, 0.08)',
      accent: '#0284C7',
    };
  }
  return {
    bg: '#000000',
    surface: '#0B0B0E',
    surfaceSubtle: '#121216',
    border: 'rgba(255, 255, 255, 0.09)',
    borderStrong: 'rgba(255, 255, 255, 0.15)',
    text: '#F4F4F5',
    textMuted: '#A1A1AA',
    textSubtle: '#71717A',
    track: '#1C1C21',
    divider: 'rgba(255, 255, 255, 0.08)',
    accent: '#38BDF8',
  };
}

function renderBrandMark(accent: string, textColor: string, subtleColor: string, intentLabel: string): string {
  return `
    <g transform="translate(56, 48)">
      <circle cx="20" cy="20" r="17" fill="none" stroke="${subtleColor}" stroke-opacity="0.35" stroke-width="2" />
      <path d="M20 3 A17 17 0 1 1 5.2 28.5" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" />
      <line x1="20" y1="3" x2="20" y2="11" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="20" cy="20" r="2.2" fill="${textColor}" />
      <text x="52" y="18" fill="${textColor}" font-family="Outfit, system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" letter-spacing="-0.4">Time Flux</text>
      <text x="52" y="36" fill="${subtleColor}" font-family="DM Sans, system-ui, -apple-system, sans-serif" font-size="13" font-weight="500">${escapeXml(intentLabel)}</text>
    </g>
  `;
}

function renderUnitVisual(
  mode: VisualizationMode,
  pct: number,
  color: string,
  track: string,
  gridRows: number,
  gridCols: number,
): string {
  const clamped = Math.max(0, Math.min(100, pct));

  if (mode === 'orbits') {
    const r = 74;
    const angle = ((clamped / 100) * 360 - 90) * (Math.PI / 180);
    const px = 90 + r * Math.cos(angle);
    const py = 90 + r * Math.sin(angle);
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - clamped / 100);
    return `
      <g transform="translate(888, 178)">
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="${track}" stroke-width="10" />
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
          transform="rotate(-90 90 90)" />
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="8" fill="#ffffff" stroke="${color}" stroke-width="4" />
      </g>
    `;
  }

  if (mode === 'radialSlice') {
    const r = 40;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - clamped / 100);
    return `
      <g transform="translate(888, 178)">
        <circle cx="90" cy="90" r="80" fill="${track}" />
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="${color}" stroke-width="80"
          stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
          transform="rotate(-90 90 90)" />
      </g>
    `;
  }

  if (mode === 'pixels') {
    const rows = Math.min(gridRows, 10);
    const cols = Math.min(gridCols, 16);
    const total = rows * cols;
    const filled = Math.round((clamped / 100) * total);
    const cellW = Math.floor((180 - (cols - 1) * 3) / cols);
    const cellH = Math.floor((140 - (rows - 1) * 3) / rows);
    const size = Math.max(4, Math.min(cellW, cellH));
    const gridW = cols * size + (cols - 1) * 3;
    const gridH = rows * size + (rows - 1) * 3;
    const ox = Math.floor((180 - gridW) / 2);
    const oy = Math.floor((160 - gridH) / 2);
    const rects: string[] = [];
    for (let i = 0; i < total; i++) {
      const rr = Math.floor(i / cols);
      const cc = i % cols;
      rects.push(
        `<rect x="${ox + cc * (size + 3)}" y="${oy + rr * (size + 3)}" width="${size}" height="${size}" rx="2" fill="${i < filled ? color : track}" />`,
      );
    }
    return `<g transform="translate(888, 188)">${rects.join('')}</g>`;
  }

  if (mode === 'spiral') {
    const cx = 90;
    const cy = 90;
    const a = 6;
    const b = 18;
    const rotations = 3.5;
    const steps = 160;
    let d = `M ${cx + a} ${cy}`;
    for (let i = 1; i <= steps; i++) {
      const t = (i / steps) * rotations * 2 * Math.PI;
      const rad = a + (b * t) / (2 * Math.PI);
      const x = cx + rad * Math.cos(t - Math.PI / 2);
      const y = cy + rad * Math.sin(t - Math.PI / 2);
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const approxLen = 1020;
    return `
      <g transform="translate(888, 178)">
        <path d="${d}" fill="none" stroke="${track}" stroke-width="8" stroke-linecap="round" />
        <path d="${d}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
          stroke-dasharray="${Math.round((clamped / 100) * approxLen)} ${approxLen}" />
      </g>
    `;
  }

  if (mode === 'hourglass') {
    const topFill = Math.max(0, 1 - clamped / 100);
    const botFill = clamped / 100;
    const topY = 92 - 74 * topFill;
    const botY = 172 - 74 * botFill;
    return `
      <g transform="translate(918, 178)">
        <defs>
          <clipPath id="hgTop"><polygon points="8,14 112,14 66,92 54,92"/></clipPath>
          <clipPath id="hgBot"><polygon points="54,94 66,94 112,172 8,172"/></clipPath>
        </defs>
        <rect x="8" y="${topY.toFixed(1)}" width="104" height="${(78 * topFill).toFixed(1)}" fill="${color}" clip-path="url(#hgTop)" />
        <rect x="8" y="${botY.toFixed(1)}" width="104" height="${(78 * botFill).toFixed(1)}" fill="${color}" clip-path="url(#hgBot)" />
        <polygon points="8,14 112,14 66,92 54,92" fill="none" stroke="${track}" stroke-width="4" stroke-linejoin="round" />
        <polygon points="54,94 66,94 112,172 8,172" fill="none" stroke="${track}" stroke-width="4" stroke-linejoin="round" />
        <line x1="2" y1="12" x2="118" y2="12" stroke="${track}" stroke-width="5" stroke-linecap="round" />
        <line x1="2" y1="174" x2="118" y2="174" stroke="${track}" stroke-width="5" stroke-linecap="round" />
      </g>
    `;
  }

  return '';
}

export function generateSvgOgImage(params: OgRenderParams): string {
  const theme: 'dark' | 'light' = params.theme === 'light' ? 'light' : 'dark';
  const pal = getPalette(theme);
  const offsetMinutes = parseUtcOffset(params.tz);
  const weekStart: WeekStartDay = String(params.weekStart) === '1' ? 1 : 0;
  const mode: VisualizationMode =
    params.mode === 'orbits' ||
    params.mode === 'pixels' ||
    params.mode === 'spiral' ||
    params.mode === 'hourglass' ||
    params.mode === 'radialSlice'
      ? params.mode
      : 'bars';

  const nowMs = Date.now();
  const header = formatLocalDateTimeHeader(nowMs, offsetMinutes);

  const routeState = createDefaultDeepLinkState();
  const rawItem = params.item?.toLowerCase();
  if (rawItem && rawItem !== 'all' && isTimeUnitId(rawItem)) {
    routeState.item = rawItem as TimeUnitId;
  }
  const rawTab = params.tab?.toLowerCase();
  if (rawTab === 'customize' || rawTab === 'settings' || rawTab === 'colors') {
    routeState.tab = 'customize';
    if (rawTab === 'colors' || params.sub === 'colors') routeState.customizeSubTab = 'colors';
    else if (params.sub === 'visibility') routeState.customizeSubTab = 'visibility';
    else if (params.sub === 'precision') routeState.customizeSubTab = 'precision';
  } else if (rawTab === 'community' || rawTab === 'comments' || rawTab === 'feedback') {
    routeState.tab = 'community';
    if (rawTab === 'feedback' || params.sub === 'ratings' || params.sub === 'feedback') routeState.communitySubTab = 'ratings';
  } else if (rawTab === 'about') {
    routeState.tab = 'about';
  }
  if (params.scale === 'micro' || params.scale === 'cyclical' || params.scale === 'macro' || params.scale === 'mega') {
    routeState.scale = params.scale;
  }
  routeState.mode = mode;
  routeState.theme = theme;
  routeState.tz = params.tz ? String(params.tz) : null;
  routeState.weekStart = weekStart;
  routeState.birth = params.birth || null;
  routeState.color = params.color || null;
  routeState.focus = Boolean(params.focus);

  const meta = getRouteMeta(routeState, nowMs);
  const accent = meta.accentColor || pal.accent;

  // 1. SINGLE METRIC CARD
  if (routeState.item) {
    const snap = computeUnitSnapshot(routeState.item, nowMs, {
      offsetMinutes,
      weekStartDay: weekStart,
      birthDate: routeState.birth,
      customColor: routeState.color,
    });
    const clamped = Math.max(0, Math.min(100, snap.percentage));
    const showRightVisual = mode !== 'bars';
    const barWidth = showRightVisual ? 730 : 992;
    const filledWidth = Math.max(barWidth * (clamped / 100), clamped > 0 ? 12 : 0);

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
      <defs>
        <radialGradient id="glow" cx="18%" cy="18%" r="55%">
          <stop offset="0%" stop-color="${snap.color}" stop-opacity="${theme === 'dark' ? '0.18' : '0.10'}" />
          <stop offset="100%" stop-color="${pal.bg}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="${pal.bg}" />
      <rect width="1200" height="630" fill="url(#glow)" />
      ${renderBrandMark(snap.color, pal.text, pal.textSubtle, meta.intentLabel)}

      <text x="1144" y="69" fill="${pal.textMuted}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" font-weight="500" text-anchor="end">${escapeXml(header.time24)} · ${escapeXml(header.tzLabel)}</text>

      <!-- Main flat single-elevation card -->
      <rect x="56" y="124" width="1088" height="404" rx="28" fill="${pal.surface}" stroke="${pal.borderStrong}" stroke-width="1" />

      <text x="104" y="196" fill="${pal.text}" font-family="Outfit, system-ui, -apple-system, sans-serif" font-size="44" font-weight="700" letter-spacing="-1">${escapeXml(snap.title)}</text>
      <text x="104" y="232" fill="${pal.textMuted}" font-family="DM Sans, system-ui, -apple-system, sans-serif" font-size="19" font-weight="500">${escapeXml(snap.period)}</text>

      <text x="104" y="332" fill="${snap.color}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="84" font-weight="700" letter-spacing="-3">${snap.percentage.toFixed(2)}<tspan font-size="42" font-weight="600" fill="${pal.textMuted}">%</tspan></text>

      ${showRightVisual ? renderUnitVisual(mode, clamped, snap.color, pal.track, snap.gridRows, snap.gridCols) : ''}

      <!-- Precision Track -->
      <rect x="104" y="368" width="${barWidth}" height="20" rx="10" fill="${pal.track}" />
      <rect x="104" y="368" width="${filledWidth.toFixed(1)}" height="20" rx="10" fill="${snap.color}" />

      <!-- Unboxed Metadata Row -->
      <line x1="104" y1="422" x2="1096" y2="422" stroke="${pal.divider}" stroke-width="1" />
      <text x="104" y="458" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14" font-weight="500">Elapsed</text>
      <text x="104" y="490" fill="${pal.text}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" font-weight="600">${escapeXml(snap.elapsed)}</text>

      <text x="440" y="458" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14" font-weight="500">Remaining</text>
      <text x="440" y="490" fill="${pal.text}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" font-weight="600">${escapeXml(snap.remaining)}</text>

      <text x="776" y="458" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14" font-weight="500">Still Ahead</text>
      <text x="776" y="490" fill="${snap.color}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" font-weight="600">${(100 - clamped).toFixed(1)}%</text>

      <text x="56" y="578" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="15">${escapeXml(header.dateShort)} · Accurate live snapshot</text>
      <text x="1144" y="578" fill="${pal.textMuted}" font-family="DM Sans, system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="end">Open live view →</text>
    </svg>`;
  }

  // 2. NON-OVERVIEW SECTION CARDS (Customize / Community / About)
  if (routeState.tab !== 'overview') {
    const yearSnap = computeUnitSnapshot('year', nowMs, { offsetMinutes, weekStartDay: weekStart });
    const daySnap = computeUnitSnapshot('day', nowMs, { offsetMinutes, weekStartDay: weekStart });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
      <defs>
        <radialGradient id="glowSec" cx="80%" cy="20%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="${theme === 'dark' ? '0.16' : '0.09'}" />
          <stop offset="100%" stop-color="${pal.bg}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="630" fill="${pal.bg}" />
      <rect width="1200" height="630" fill="url(#glowSec)" />
      ${renderBrandMark(accent, pal.text, pal.textSubtle, meta.intentLabel)}
      <text x="1144" y="69" fill="${pal.textMuted}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" text-anchor="end">${escapeXml(header.dateShort)} · ${escapeXml(header.tzLabel)}</text>

      <rect x="56" y="124" width="1088" height="404" rx="28" fill="${pal.surface}" stroke="${pal.borderStrong}" stroke-width="1" />
      <text x="108" y="256" fill="${pal.text}" font-family="Outfit, system-ui, sans-serif" font-size="54" font-weight="700" letter-spacing="-1.2">${escapeXml(meta.heading)}</text>
      <text x="108" y="308" fill="${pal.textMuted}" font-family="DM Sans, system-ui, sans-serif" font-size="22" font-weight="400">${escapeXml(meta.description.slice(0, 74))}${meta.description.length > 74 ? '…' : ''}</text>

      <line x1="108" y1="382" x2="1092" y2="382" stroke="${pal.divider}" stroke-width="1" />
      <text x="108" y="424" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14">Year right now</text>
      <text x="108" y="460" fill="${yearSnap.color}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="30" font-weight="700">${yearSnap.percentage.toFixed(1)}%</text>
      <text x="380" y="424" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14">Day right now</text>
      <text x="380" y="460" fill="${daySnap.color}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="30" font-weight="700">${daySnap.percentage.toFixed(1)}%</text>
      <text x="652" y="424" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="14">Local clock</text>
      <text x="652" y="460" fill="${pal.text}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="30" font-weight="700">${escapeXml(header.time24)}</text>

      <text x="56" y="578" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="15">Time Flux · 15 live time scales on AMOLED</text>
      <text x="1144" y="578" fill="${accent}" font-family="DM Sans, system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="end">Open section →</text>
    </svg>`;
  }

  // 3. OVERVIEW OR FILTERED SCALE MATRIX
  const snapshots = computeScaleSnapshots(routeState.scale, nowMs, {
    offsetMinutes,
    weekStartDay: weekStart,
    birthDate: routeState.birth,
  });
  const cols = snapshots.length <= 4 ? 2 : 3;
  const gap = 20;
  const cardW = Math.floor((1088 - gap * (cols - 1)) / cols);
  const rows = Math.ceil(snapshots.length / cols);
  const cardH = rows === 1 ? 260 : 186;
  const gridTop = snapshots.length <= 4 ? 148 : 132;

  const cardsSvg = snapshots
    .map((s, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 56 + col * (cardW + gap);
      const y = gridTop + row * (cardH + gap);
      const clamped = Math.max(0, Math.min(100, s.percentage));
      const trackW = cardW - 56;
      const fillW = Math.max(trackW * (clamped / 100), clamped > 0 ? 8 : 0);
      return `
        <g transform="translate(${x}, ${y})">
          <rect width="${cardW}" height="${cardH}" rx="20" fill="${pal.surface}" stroke="${pal.border}" stroke-width="1" />
          <text x="28" y="46" fill="${pal.text}" font-family="Outfit, system-ui, sans-serif" font-size="22" font-weight="600">${escapeXml(s.label)}</text>
          <text x="${cardW - 28}" y="46" fill="${s.color}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="24" font-weight="700" text-anchor="end">${s.percentage.toFixed(1)}%</text>
          <rect x="28" y="72" width="${trackW}" height="10" rx="5" fill="${pal.track}" />
          <rect x="28" y="72" width="${fillW.toFixed(1)}" height="10" rx="5" fill="${s.color}" />
          <text x="28" y="${cardH - 38}" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="13">${escapeXml(s.elapsed)} elapsed</text>
          <text x="${cardW - 28}" y="${cardH - 38}" fill="${pal.textMuted}" font-family="DM Sans, system-ui, sans-serif" font-size="13" text-anchor="end">${escapeXml(s.remaining)} left</text>
        </g>
      `;
    })
    .join('');

  const scaleTitle = routeState.scale === 'all' ? 'Live multi-scale overview' : `${SECTION_META[routeState.scale].label} overview`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
    <defs>
      <radialGradient id="glowGrid" cx="15%" cy="10%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="${theme === 'dark' ? '0.14' : '0.07'}" />
        <stop offset="100%" stop-color="${pal.bg}" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="${pal.bg}" />
    <rect width="1200" height="630" fill="url(#glowGrid)" />
    ${renderBrandMark(accent, pal.text, pal.textSubtle, meta.intentLabel)}
    <text x="1144" y="69" fill="${pal.textMuted}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="14" text-anchor="end">${escapeXml(header.dateShort)} · ${escapeXml(header.time24)} ${escapeXml(header.tzLabel)}</text>
    ${cardsSvg}
    <text x="56" y="578" fill="${pal.textSubtle}" font-family="DM Sans, system-ui, sans-serif" font-size="15">${escapeXml(scaleTitle)} · 15 tracked horizons</text>
    <text x="1144" y="578" fill="${accent}" font-family="DM Sans, system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="end">Track live →</text>
  </svg>`;
}
