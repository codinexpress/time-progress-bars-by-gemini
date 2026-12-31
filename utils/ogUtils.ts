import { TimeUnitId, WeekStartDay } from '../types';
import {
  SECTION_META,
  computeUnitSnapshot,
  formatUtcOffsetLabel,
  formatUtcOffsetString,
  getUserTimezoneOffset,
  parseUtcOffset,
} from './timeMath';
import { buildOgImageUrl } from './deepLinks';

export {
  formatUtcOffsetLabel,
  formatUtcOffsetString,
  getUserTimezoneOffset,
  parseUtcOffset,
};

export interface OgData {
  id: TimeUnitId;
  label: string;
  section: string;
  baseColor: string;
  percentage: number;
  percentageFormatted: string;
  elapsed: string;
  remaining: string;
  period: string;
}

export interface TimezoneOption {
  value: string;
  label: string;
  offsetMinutes: number | 'auto';
}

export const TIMEZONE_PRESETS: ReadonlyArray<TimezoneOption> = [
  { value: 'auto', label: 'Auto (Browser Timezone)', offsetMinutes: 'auto' },
  { value: '-12:00', label: 'UTC-12:00 · Baker Island', offsetMinutes: -720 },
  { value: '-11:00', label: 'UTC-11:00 · Pago Pago', offsetMinutes: -660 },
  { value: '-10:00', label: 'UTC-10:00 · Honolulu', offsetMinutes: -600 },
  { value: '-09:00', label: 'UTC-09:00 · Anchorage', offsetMinutes: -540 },
  { value: '-08:00', label: 'UTC-08:00 · Los Angeles, Vancouver', offsetMinutes: -480 },
  { value: '-07:00', label: 'UTC-07:00 · Denver, Phoenix', offsetMinutes: -420 },
  { value: '-06:00', label: 'UTC-06:00 · Chicago, Mexico City', offsetMinutes: -360 },
  { value: '-05:00', label: 'UTC-05:00 · New York, Toronto', offsetMinutes: -300 },
  { value: '-04:00', label: 'UTC-04:00 · Halifax, Santiago', offsetMinutes: -240 },
  { value: '-03:30', label: "UTC-03:30 · St. John's", offsetMinutes: -210 },
  { value: '-03:00', label: 'UTC-03:00 · São Paulo, Buenos Aires', offsetMinutes: -180 },
  { value: '-02:00', label: 'UTC-02:00 · Mid-Atlantic', offsetMinutes: -120 },
  { value: '-01:00', label: 'UTC-01:00 · Azores, Cape Verde', offsetMinutes: -60 },
  { value: '+00:00', label: 'UTC+00:00 · London, Dublin, Lisbon', offsetMinutes: 0 },
  { value: '+01:00', label: 'UTC+01:00 · Paris, Berlin, Rome', offsetMinutes: 60 },
  { value: '+02:00', label: 'UTC+02:00 · Cairo, Athens, Jerusalem', offsetMinutes: 120 },
  { value: '+03:00', label: 'UTC+03:00 · Moscow, Riyadh, Nairobi', offsetMinutes: 180 },
  { value: '+03:30', label: 'UTC+03:30 · Tehran', offsetMinutes: 210 },
  { value: '+04:00', label: 'UTC+04:00 · Dubai, Baku', offsetMinutes: 240 },
  { value: '+04:30', label: 'UTC+04:30 · Kabul', offsetMinutes: 270 },
  { value: '+05:00', label: 'UTC+05:00 · Karachi, Tashkent', offsetMinutes: 300 },
  { value: '+05:30', label: 'UTC+05:30 · New Delhi, Mumbai', offsetMinutes: 330 },
  { value: '+05:45', label: 'UTC+05:45 · Kathmandu', offsetMinutes: 345 },
  { value: '+06:00', label: 'UTC+06:00 · Dhaka, Almaty', offsetMinutes: 360 },
  { value: '+06:30', label: 'UTC+06:30 · Yangon', offsetMinutes: 390 },
  { value: '+07:00', label: 'UTC+07:00 · Bangkok, Jakarta, Hanoi', offsetMinutes: 420 },
  { value: '+08:00', label: 'UTC+08:00 · Singapore, Manila, Hong Kong', offsetMinutes: 480 },
  { value: '+09:00', label: 'UTC+09:00 · Tokyo, Seoul', offsetMinutes: 540 },
  { value: '+09:30', label: 'UTC+09:30 · Adelaide, Darwin', offsetMinutes: 570 },
  { value: '+10:00', label: 'UTC+10:00 · Sydney, Melbourne', offsetMinutes: 600 },
  { value: '+10:30', label: 'UTC+10:30 · Lord Howe Island', offsetMinutes: 630 },
  { value: '+11:00', label: 'UTC+11:00 · Nouméa', offsetMinutes: 660 },
  { value: '+12:00', label: 'UTC+12:00 · Auckland, Fiji', offsetMinutes: 720 },
  { value: '+12:45', label: 'UTC+12:45 · Chatham Islands', offsetMinutes: 765 },
  { value: '+13:00', label: "UTC+13:00 · Nuku'alofa, Samoa", offsetMinutes: 780 },
  { value: '+14:00', label: 'UTC+14:00 · Kiritimati', offsetMinutes: 840 },
];

export function resolveTimezoneOffset(timezoneSetting?: string | null): number {
  if (!timezoneSetting || timezoneSetting === 'auto') {
    return getUserTimezoneOffset();
  }
  return parseUtcOffset(timezoneSetting);
}

export function getAdjustedTime(date: Date = new Date(), timezoneSetting: string = 'auto'): Date {
  if (!timezoneSetting || timezoneSetting === 'auto') return date;
  const targetOffset = parseUtcOffset(timezoneSetting);
  const localOffset = -date.getTimezoneOffset();
  const deltaMs = (targetOffset - localOffset) * 60 * 1000;
  return new Date(date.getTime() + deltaMs);
}

export function getTimezoneDisplayName(timezoneSetting: string = 'auto'): string {
  if (!timezoneSetting || timezoneSetting === 'auto') {
    const localOffset = getUserTimezoneOffset();
    return `Local (${formatUtcOffsetLabel(localOffset)})`;
  }
  const matched = TIMEZONE_PRESETS.find((p) => p.value === timezoneSetting);
  if (matched) return matched.label;
  return formatUtcOffsetLabel(parseUtcOffset(timezoneSetting));
}

export function getUnitOgData(
  unitId: TimeUnitId,
  date: Date = new Date(),
  weekStartDay: WeekStartDay = 0,
  birthDate?: string,
  offsetMinutes = 0,
): OgData {
  const snap = computeUnitSnapshot(unitId, date.getTime(), {
    offsetMinutes,
    weekStartDay,
    birthDate,
  });
  return {
    id: snap.id,
    label: snap.label,
    section: SECTION_META[snap.section].label,
    baseColor: snap.color,
    percentage: snap.percentage,
    percentageFormatted: `${snap.percentage.toFixed(2)}%`,
    elapsed: snap.elapsed,
    remaining: snap.remaining,
    period: snap.period,
  };
}

export function generateCacheNonce(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
}

export function getOgImageUrl(params: {
  item?: TimeUnitId | null;
  tab?: 'overview' | 'customize' | 'community' | 'about';
  scale?: 'all' | 'micro' | 'cyclical' | 'macro' | 'mega';
  mode?: 'bars' | 'orbits' | 'pixels' | 'spiral' | 'hourglass' | 'radialSlice' | null;
  theme?: 'light' | 'dark' | null;
  tz?: string | null;
  weekStart?: WeekStartDay | null;
  birth?: string | null;
  color?: string | null;
  focus?: boolean;
  t?: number | string | null;
  v?: string | null;
  origin?: string;
}): string {
  return buildOgImageUrl(
    {
      tab: params.tab,
      item: params.item,
      scale: params.scale,
      mode: params.mode,
      theme: params.theme,
      tz: params.tz,
      weekStart: params.weekStart,
      birth: params.birth,
      color: params.color,
      focus: params.focus,
      t: params.t,
      v: params.v,
    },
    params.origin || '',
  );
}

export function getSocialShareLinks(params: { url: string; title: string; text: string }) {
  const encodedUrl = encodeURIComponent(params.url);
  const encodedTitle = encodeURIComponent(params.title);
  const encodedText = encodeURIComponent(params.text);

  return {
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    reddit: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`,
    telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
  };
}

export function getPlatformDebuggerLinks(url: string) {
  const encodedUrl = encodeURIComponent(url);
  return {
    facebook: `https://developers.facebook.com/tools/debug/?q=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/post-inspector/inspect/${encodedUrl}`,
    twitter: `https://cards-dev.twitter.com/validator`,
    telegram: `https://t.me/WebpageBot`,
  };
}
