import { ImageResponse } from '@vercel/og';
import type { WeekStartDay } from '../types';
import {
  SECTION_META,
  computeScaleSnapshots,
  computeUnitSnapshot,
  formatLocalDateTimeHeader,
  isSectionId,
  isTimeUnitId,
  parseUtcOffset,
} from '../utils/timeMath';
import { createDefaultDeepLinkState, getRouteMeta, isValidMode } from '../utils/deepLinks';

export const config = {
  runtime: 'edge',
};

function getPalette(isLight: boolean) {
  if (isLight) {
    return {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      border: 'rgba(15, 23, 42, 0.10)',
      text: '#09090B',
      muted: '#52525B',
      subtle: '#71717A',
      track: '#E2E8F0',
      divider: 'rgba(15, 23, 42, 0.08)',
      accent: '#0284C7',
    };
  }
  return {
    bg: '#000000',
    surface: '#0B0B0E',
    border: 'rgba(255, 255, 255, 0.10)',
    text: '#F4F4F5',
    muted: '#A1A1AA',
    subtle: '#71717A',
    track: '#1C1C21',
    divider: 'rgba(255, 255, 255, 0.08)',
    accent: '#38BDF8',
  };
}

export default async function handler(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawItem = searchParams.get('item') || searchParams.get('unit') || searchParams.get('card');
    const rawTab = searchParams.get('tab')?.toLowerCase();
    const rawSub = searchParams.get('sub')?.toLowerCase();
    const rawScale = searchParams.get('scale')?.toLowerCase();
    const rawMode = searchParams.get('mode');
    const rawTheme = searchParams.get('theme')?.toLowerCase();
    const rawTz = searchParams.get('tz') || searchParams.get('offset') || searchParams.get('tzOffset');
    const rawWeekStart = searchParams.get('weekStart') || searchParams.get('ws');
    const rawBirth = searchParams.get('birth') || searchParams.get('birthDate');
    const rawColor = searchParams.get('color');
    const isFocus = searchParams.get('focus') === '1' || searchParams.get('focus') === 'true';

    const isLight = rawTheme === 'light';
    const pal = getPalette(isLight);
    const offsetMinutes = parseUtcOffset(rawTz);
    const weekStart: WeekStartDay = rawWeekStart === '1' ? 1 : 0;
    const mode = isValidMode(rawMode) ? rawMode : 'bars';
    const nowMs = Date.now();
    const header = formatLocalDateTimeHeader(nowMs, offsetMinutes);

    const routeState = createDefaultDeepLinkState();
    if (rawItem && isTimeUnitId(rawItem)) routeState.item = rawItem.toLowerCase() as typeof routeState.item;
    if (rawTab === 'customize' || rawTab === 'settings' || rawTab === 'colors') {
      routeState.tab = 'customize';
      if (rawTab === 'colors' || rawSub === 'colors') routeState.customizeSubTab = 'colors';
      else if (rawSub === 'visibility') routeState.customizeSubTab = 'visibility';
      else if (rawSub === 'precision') routeState.customizeSubTab = 'precision';
    } else if (rawTab === 'community' || rawTab === 'comments' || rawTab === 'feedback') {
      routeState.tab = 'community';
      if (rawTab === 'feedback' || rawSub === 'ratings' || rawSub === 'feedback') routeState.communitySubTab = 'ratings';
    } else if (rawTab === 'about') {
      routeState.tab = 'about';
    }
    if (rawScale && isSectionId(rawScale)) routeState.scale = rawScale;
    routeState.mode = mode;
    routeState.theme = isLight ? 'light' : 'dark';
    routeState.tz = rawTz;
    routeState.weekStart = weekStart;
    routeState.birth = rawBirth;
    routeState.color = rawColor;
    routeState.focus = isFocus;

    const meta = getRouteMeta(routeState, nowMs);
    const accent = meta.accentColor || pal.accent;

    const responseHeaders = {
      'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0, s-maxage=0',
      Pragma: 'no-cache',
      Expires: '0',
    };

    const BrandHeader = ({ rightText, dotColor }: { rightText: string; dotColor: string }) => (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '20px',
              border: `2px solid ${dotColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pal.surface,
            }}
          >
            <div style={{ width: '8px', height: '8px', borderRadius: '4px', backgroundColor: dotColor }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '24px', fontWeight: 700, color: pal.text, letterSpacing: '-0.02em' }}>
              Time Flux
            </span>
            <span style={{ fontSize: '13px', fontWeight: 500, color: pal.subtle }}>
              {meta.intentLabel}
            </span>
          </div>
        </div>
        <span style={{ fontSize: '15px', fontWeight: 500, color: pal.muted }}>
          {rightText}
        </span>
      </div>
    );

    // 1. SINGLE METRIC CARD
    if (routeState.item) {
      const snap = computeUnitSnapshot(routeState.item, nowMs, {
        offsetMinutes,
        weekStartDay: weekStart,
        birthDate: rawBirth,
        customColor: rawColor,
      });
      const clamped = Math.max(0, Math.min(100, snap.percentage));

      return new ImageResponse(
        (
          <div
            style={{
              height: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: pal.bg,
              backgroundImage: `radial-gradient(circle at 18% 18%, ${snap.color}${isLight ? '1A' : '2E'} 0%, transparent 55%)`,
              padding: '46px 56px',
              color: pal.text,
              fontFamily: 'sans-serif',
            }}
          >
            <BrandHeader rightText={`${header.time24} · ${header.tzLabel}`} dotColor={snap.color} />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: pal.surface,
                border: `1px solid ${pal.border}`,
                borderRadius: '28px',
                padding: '40px 46px',
                marginTop: '20px',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '44px', fontWeight: 700, color: pal.text, letterSpacing: '-0.02em' }}>
                    {snap.title}
                  </span>
                  <span style={{ fontSize: '20px', color: pal.muted, marginTop: '6px' }}>
                    {snap.period}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '82px', fontWeight: 700, color: snap.color, lineHeight: 1, letterSpacing: '-0.03em' }}>
                    {snap.percentage.toFixed(2)}
                  </span>
                  <span style={{ fontSize: '36px', fontWeight: 600, color: pal.muted }}>%</span>
                </div>
              </div>

              <div
                style={{
                  width: '100%',
                  height: '22px',
                  backgroundColor: pal.track,
                  borderRadius: '11px',
                  overflow: 'hidden',
                  display: 'flex',
                  marginTop: '34px',
                }}
              >
                <div
                  style={{
                    width: `${clamped}%`,
                    height: '100%',
                    backgroundColor: snap.color,
                    borderRadius: '11px',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '32px',
                  paddingTop: '24px',
                  borderTop: `1px solid ${pal.divider}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Elapsed</span>
                  <span style={{ fontSize: '26px', fontWeight: 600, color: pal.text, marginTop: '4px' }}>
                    {snap.elapsed}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Remaining</span>
                  <span style={{ fontSize: '26px', fontWeight: 600, color: pal.text, marginTop: '4px' }}>
                    {snap.remaining}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Still Ahead</span>
                  <span style={{ fontSize: '26px', fontWeight: 600, color: snap.color, marginTop: '4px' }}>
                    {(100 - clamped).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: pal.subtle }}>
              <span>{header.dateShort} · Accurate live snapshot</span>
              <span style={{ color: snap.color, fontWeight: 600 }}>Open live view</span>
            </div>
          </div>
        ),
        { width: 1200, height: 630, headers: responseHeaders },
      );
    }

    // 2. NON-OVERVIEW DESTINATION CARD
    if (routeState.tab !== 'overview') {
      const yearSnap = computeUnitSnapshot('year', nowMs, { offsetMinutes, weekStartDay: weekStart });
      const daySnap = computeUnitSnapshot('day', nowMs, { offsetMinutes, weekStartDay: weekStart });
      return new ImageResponse(
        (
          <div
            style={{
              height: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              backgroundColor: pal.bg,
              backgroundImage: `radial-gradient(circle at 82% 22%, ${accent}${isLight ? '18' : '2A'} 0%, transparent 55%)`,
              padding: '46px 56px',
              color: pal.text,
              fontFamily: 'sans-serif',
            }}
          >
            <BrandHeader rightText={`${header.dateShort} · ${header.tzLabel}`} dotColor={accent} />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                backgroundColor: pal.surface,
                border: `1px solid ${pal.border}`,
                borderRadius: '28px',
                padding: '48px 52px',
                marginTop: '20px',
                marginBottom: '20px',
                flexGrow: 1,
              }}
            >
              <span style={{ fontSize: '54px', fontWeight: 700, color: pal.text, letterSpacing: '-0.025em' }}>
                {meta.heading}
              </span>
              <span style={{ fontSize: '22px', color: pal.muted, marginTop: '14px', maxWidth: '880px' }}>
                {meta.description}
              </span>

              <div
                style={{
                  display: 'flex',
                  gap: '72px',
                  marginTop: '48px',
                  paddingTop: '28px',
                  borderTop: `1px solid ${pal.divider}`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Year right now</span>
                  <span style={{ fontSize: '30px', fontWeight: 700, color: yearSnap.color, marginTop: '4px' }}>
                    {yearSnap.percentage.toFixed(1)}%
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Day right now</span>
                  <span style={{ fontSize: '30px', fontWeight: 700, color: daySnap.color, marginTop: '4px' }}>
                    {daySnap.percentage.toFixed(1)}%
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '14px', color: pal.subtle }}>Clock</span>
                  <span style={{ fontSize: '30px', fontWeight: 700, color: pal.text, marginTop: '4px' }}>
                    {header.time24}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: pal.subtle }}>
              <span>Time Flux · 15 live time scales on AMOLED</span>
              <span style={{ color: accent, fontWeight: 600 }}>Open section</span>
            </div>
          </div>
        ),
        { width: 1200, height: 630, headers: responseHeaders },
      );
    }

    // 3. OVERVIEW OR FILTERED SCALE MATRIX
    const snapshots = computeScaleSnapshots(routeState.scale, nowMs, {
      offsetMinutes,
      weekStartDay: weekStart,
      birthDate: rawBirth,
    });
    const isFourGrid = snapshots.length <= 4;
    const cardWidth = isFourGrid ? '532px' : '348px';
    const cardHeight = isFourGrid ? '186px' : '184px';
    const footerLabel =
      routeState.scale === 'all'
        ? 'Live multi-scale overview · 15 tracked horizons'
        : `${SECTION_META[routeState.scale].label} · ${SECTION_META[routeState.scale].description}`;

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            backgroundColor: pal.bg,
            backgroundImage: `radial-gradient(circle at 14% 12%, ${accent}${isLight ? '14' : '24'} 0%, transparent 55%)`,
            padding: '44px 56px',
            color: pal.text,
            fontFamily: 'sans-serif',
          }}
        >
          <BrandHeader rightText={`${header.dateShort} · ${header.time24} ${header.tzLabel}`} dotColor={accent} />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '20px',
              marginTop: '20px',
              marginBottom: '20px',
            }}
          >
            {snapshots.map((s) => {
              const clamped = Math.max(0, Math.min(100, s.percentage));
              return (
                <div
                  key={s.id}
                  style={{
                    width: cardWidth,
                    height: cardHeight,
                    backgroundColor: pal.surface,
                    border: `1px solid ${pal.border}`,
                    borderRadius: '20px',
                    padding: '24px 26px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '22px', fontWeight: 600, color: pal.text }}>{s.label}</span>
                    <span style={{ fontSize: '24px', fontWeight: 700, color: s.color }}>{s.percentage.toFixed(1)}%</span>
                  </div>
                  <div
                    style={{
                      width: '100%',
                      height: '10px',
                      backgroundColor: pal.track,
                      borderRadius: '5px',
                      overflow: 'hidden',
                      display: 'flex',
                    }}
                  >
                    <div
                      style={{
                        width: `${clamped}%`,
                        height: '100%',
                        backgroundColor: s.color,
                        borderRadius: '5px',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: pal.subtle }}>
                    <span>{s.elapsed} elapsed</span>
                    <span style={{ color: pal.muted }}>{s.remaining} left</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', color: pal.subtle }}>
            <span>{footerLabel}</span>
            <span style={{ color: accent, fontWeight: 600 }}>Track live</span>
          </div>
        </div>
      ),
      { width: 1200, height: 630, headers: responseHeaders },
    );
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return new Response(`Failed to generate Open Graph image: ${message}`, { status: 500 });
  }
}
