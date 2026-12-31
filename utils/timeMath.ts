// Pure UTC-safe shared time calculation engine.
// Used identically by the live React UI, Vercel Edge OG renderer (/api/og),
// Edge HTML meta middleware, Vite dev middleware, and client SVG/PNG exporter.
// Zero React, DOM, or Node-only imports.

import type { SectionId, TimeDetails, TimeUnitId, VisualizationMode, WeekStartDay } from '../types';

export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;
export const MS_PER_HOUR = 60 * MS_PER_MINUTE;
export const MS_PER_DAY = 24 * MS_PER_HOUR;

export const DEFAULT_BIRTH_DATE = '1990-01-01';
export const LIFE_BASELINE_YEARS = 72;

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

export const WEEKDAY_SHORT = [
  'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat',
] as const;

export interface TimeUnitMeta {
  id: TimeUnitId;
  label: string;
  title: string;
  section: SectionId;
  baseColor: string;
  description: string;
  gridRows: number;
  gridCols: number;
  pixelLegend: string;
}

export const TIME_UNIT_IDS: readonly TimeUnitId[] = [
  'second', 'minute', 'hour', 'heartbeat',
  'day', 'daylight', 'week', 'moon',
  'month', 'quarter', 'year', 'season',
  'decade', 'century', 'life',
] as const;

export const SECTION_ORDER: readonly SectionId[] = ['micro', 'cyclical', 'macro', 'mega'] as const;

export const SECTION_META: Record<SectionId, { label: string; shortLabel: string; description: string; accent: string }> = {
  micro: {
    label: 'Micro Scale',
    shortLabel: 'Micro',
    description: 'Immediate pulses from milliseconds to the current hour.',
    accent: '#14b8a6',
  },
  cyclical: {
    label: 'Cyclical Scale',
    shortLabel: 'Cyclical',
    description: 'Daily solar rhythm, weekly cadence, and lunar phases.',
    accent: '#38bdf8',
  },
  macro: {
    label: 'Macro Scale',
    shortLabel: 'Macro',
    description: 'Months, quarters, seasons, and the arc of the year.',
    accent: '#a78bfa',
  },
  mega: {
    label: 'Mega Scale',
    shortLabel: 'Mega',
    description: 'Long horizons spanning decades, centuries, and a lifetime.',
    accent: '#f472b6',
  },
};

export const MODE_META: Record<VisualizationMode, { id: VisualizationMode; label: string; shortLabel: string }> = {
  bars: { id: 'bars', label: 'Bars', shortLabel: 'Bars' },
  orbits: { id: 'orbits', label: 'Orbits', shortLabel: 'Orbits' },
  pixels: { id: 'pixels', label: 'Pixels', shortLabel: 'Pixels' },
  spiral: { id: 'spiral', label: 'Spiral', shortLabel: 'Spiral' },
  hourglass: { id: 'hourglass', label: 'Hourglass', shortLabel: 'Glass' },
  radialSlice: { id: 'radialSlice', label: 'Radial', shortLabel: 'Radial' },
};

export const TIME_UNITS_META: Record<TimeUnitId, TimeUnitMeta> = {
  second: {
    id: 'second',
    label: 'Second',
    title: 'Second Progress',
    section: 'micro',
    baseColor: '#2dd4bf',
    description: 'Real-time millisecond sweep inside the current second.',
    gridRows: 10,
    gridCols: 10,
    pixelLegend: '1 pixel = 10 milliseconds',
  },
  minute: {
    id: 'minute',
    label: 'Minute',
    title: 'Minute Progress',
    section: 'micro',
    baseColor: '#22d3ee',
    description: 'Seconds elapsed and remaining in the current minute.',
    gridRows: 6,
    gridCols: 10,
    pixelLegend: '1 pixel = 1 second',
  },
  hour: {
    id: 'hour',
    label: 'Hour',
    title: 'Hour Progress',
    section: 'micro',
    baseColor: '#60a5fa',
    description: 'Track minutes ticking through the current hour.',
    gridRows: 6,
    gridCols: 10,
    pixelLegend: '1 pixel = 1 minute',
  },
  heartbeat: {
    id: 'heartbeat',
    label: 'Heartbeat',
    title: 'Heartbeat Rhythm',
    section: 'micro',
    baseColor: '#f87171',
    description: 'Simulated 800ms resting cardiac rhythm (~75 BPM).',
    gridRows: 10,
    gridCols: 10,
    pixelLegend: '1 pixel = 1% of cycle',
  },
  day: {
    id: 'day',
    label: 'Day',
    title: 'Day Progress',
    section: 'cyclical',
    baseColor: '#38bdf8',
    description: 'Your 24-hour diurnal cycle from midnight to midnight.',
    gridRows: 4,
    gridCols: 6,
    pixelLegend: '1 pixel = 1 hour',
  },
  daylight: {
    id: 'daylight',
    label: 'Daylight',
    title: 'Daylight Progress',
    section: 'cyclical',
    baseColor: '#fbbf24',
    description: 'Estimated solar window between sunrise and sunset.',
    gridRows: 10,
    gridCols: 10,
    pixelLegend: '1 pixel = 1% of daylight',
  },
  week: {
    id: 'week',
    label: 'Week',
    title: 'Week Progress',
    section: 'cyclical',
    baseColor: '#34d399',
    description: 'Seven-day cadence aligned to your chosen start day.',
    gridRows: 1,
    gridCols: 7,
    pixelLegend: '1 pixel = 1 day',
  },
  moon: {
    id: 'moon',
    label: 'Moon Phase',
    title: 'Lunar Phase',
    section: 'cyclical',
    baseColor: '#cbd5e1',
    description: 'Live 29.53-day synodic lunar cycle and phase.',
    gridRows: 5,
    gridCols: 6,
    pixelLegend: '1 pixel ≈ 1 day',
  },
  month: {
    id: 'month',
    label: 'Month',
    title: 'Month Progress',
    section: 'macro',
    baseColor: '#a78bfa',
    description: 'Days elapsed and remaining in the current calendar month.',
    gridRows: 5,
    gridCols: 7,
    pixelLegend: '1 pixel = 1 day',
  },
  quarter: {
    id: 'quarter',
    label: 'Quarter',
    title: 'Quarter Progress',
    section: 'macro',
    baseColor: '#fb923c',
    description: 'Three-month fiscal and planning quarter progress.',
    gridRows: 7,
    gridCols: 13,
    pixelLegend: '1 pixel ≈ 1 day',
  },
  year: {
    id: 'year',
    label: 'Year',
    title: 'Year Progress',
    section: 'macro',
    baseColor: '#fb7185',
    description: 'Live countdown across the full calendar year.',
    gridRows: 14,
    gridCols: 26,
    pixelLegend: '1 pixel ≈ 1 day',
  },
  season: {
    id: 'season',
    label: 'Season',
    title: 'Season Progress',
    section: 'macro',
    baseColor: '#a3e635',
    description: 'Northern hemisphere meteorological season tracker.',
    gridRows: 7,
    gridCols: 13,
    pixelLegend: '1 pixel ≈ 1 day',
  },
  decade: {
    id: 'decade',
    label: 'Decade',
    title: 'Decade Progress',
    section: 'mega',
    baseColor: '#818cf8',
    description: 'Ten-year horizon across the current decade.',
    gridRows: 2,
    gridCols: 5,
    pixelLegend: '1 pixel = 1 year',
  },
  century: {
    id: 'century',
    label: 'Century',
    title: 'Century Progress',
    section: 'mega',
    baseColor: '#94a3b8',
    description: 'Hundred-year span of the current century.',
    gridRows: 10,
    gridCols: 10,
    pixelLegend: '1 pixel = 1 year',
  },
  life: {
    id: 'life',
    label: 'Life Progress',
    title: 'Life Expectancy',
    section: 'mega',
    baseColor: '#f472b6',
    description: `Perspective tracker using a ${LIFE_BASELINE_YEARS}-year average baseline.`,
    gridRows: 10,
    gridCols: 10,
    pixelLegend: '1 pixel = 1 year',
  },
};

export interface UnitSnapshot extends TimeDetails {
  id: TimeUnitId;
  label: string;
  title: string;
  section: SectionId;
  sectionLabel: string;
  color: string;
  gridRows: number;
  gridCols: number;
  pixelLegend: string;
  year: number;
}

export function isTimeUnitId(value: string | null | undefined): value is TimeUnitId {
  if (!value) return false;
  return (TIME_UNIT_IDS as readonly string[]).includes(value.toLowerCase());
}

export function isSectionId(value: string | null | undefined): value is SectionId {
  if (!value) return false;
  return (SECTION_ORDER as readonly string[]).includes(value.toLowerCase());
}

export function isValidHexColor(value: string | null | undefined): string | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toLowerCase()}`;
  }
  return null;
}

export function isValidBirthDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return trimmed;
}

export function formatDuration(ms: number, detailLevel: 'full' | 'hm' | 's' | 'ms_only' = 'full'): string {
  const safeMs = Math.max(0, ms);

  if (detailLevel === 'ms_only') {
    return `${Math.floor(safeMs)}ms`;
  }

  if (detailLevel === 's') {
    return `${Math.floor(safeMs / MS_PER_SECOND)}s`;
  }

  const days = Math.floor(safeMs / MS_PER_DAY);
  const hoursRem = safeMs % MS_PER_DAY;
  const hours = Math.floor(hoursRem / MS_PER_HOUR);
  const minutesRem = hoursRem % MS_PER_HOUR;
  const minutes = Math.floor(minutesRem / MS_PER_MINUTE);
  const secondsRem = minutesRem % MS_PER_MINUTE;
  const seconds = Math.floor(secondsRem / MS_PER_SECOND);
  const finalMs = Math.floor(secondsRem % MS_PER_SECOND);

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 && (detailLevel === 'full' || detailLevel === 'hm')) {
    parts.push(`${minutes}m`);
  }

  if (detailLevel === 'full') {
    if (seconds > 0 || (parts.length > 0 && finalMs > 0)) {
      parts.push(`${seconds}s`);
    }
    if (parts.length === 0) {
      return safeMs > 0 ? `${finalMs}ms` : '0s';
    }
  }

  if (parts.length === 0) {
    return detailLevel === 'hm' ? '0m' : '0s';
  }

  return parts.join(' ');
}

export function getUserTimezoneOffset(): number {
  if (typeof window === 'undefined') return 0;
  return -new Date().getTimezoneOffset();
}

export function parseUtcOffset(tzValue: string | number | null | undefined): number {
  if (tzValue === null || tzValue === undefined || tzValue === '' || tzValue === 'auto') {
    return 0;
  }

  if (typeof tzValue === 'number') {
    if (Math.abs(tzValue) <= 14 && tzValue !== 0) {
      return Math.round(tzValue * 60);
    }
    return Math.round(tzValue);
  }

  const str = String(tzValue).trim();
  if (str === 'Z' || str === 'z' || str.toUpperCase() === 'UTC' || str.toUpperCase() === 'GMT') {
    return 0;
  }

  const isoMatch = str.match(/^([+-])(\d{1,2}):?(\d{2})?$/);
  if (isoMatch) {
    const sign = isoMatch[1] === '-' ? -1 : 1;
    const hours = parseInt(isoMatch[2], 10);
    const minutes = isoMatch[3] ? parseInt(isoMatch[3], 10) : 0;
    return sign * (hours * 60 + minutes);
  }

  const namedMatch = str.match(/^(?:UTC|GMT)\s*([+-])\s*(\d{1,2})(?::(\d{2}))?$/i);
  if (namedMatch) {
    const sign = namedMatch[1] === '-' ? -1 : 1;
    const hours = parseInt(namedMatch[2], 10);
    const minutes = namedMatch[3] ? parseInt(namedMatch[3], 10) : 0;
    return sign * (hours * 60 + minutes);
  }

  const num = parseFloat(str);
  if (!isNaN(num)) {
    if (Math.abs(num) <= 14 && num !== 0 && !str.includes('.')) {
      if (str.startsWith('+') || str.startsWith('-') || Math.abs(num) <= 12) {
        return Math.round(num * 60);
      }
    }
    return Math.round(num);
  }

  return 0;
}

export function formatUtcOffsetString(offsetMinutes: number): string {
  if (offsetMinutes === 0) return 'Z';
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function formatUtcOffsetLabel(offsetMinutes: number): string {
  if (offsetMinutes === 0) return 'UTC';
  const sign = offsetMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  if (minutes === 0) return `UTC${sign}${hours}`;
  return `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`;
}

function formatHourMin(hourDecimal: number): string {
  const clamped = ((hourDecimal % 24) + 24) % 24;
  const h = Math.floor(clamped);
  const m = Math.floor((clamped - h) * 60);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatLocalDateTimeHeader(timestampMs: number, offsetMinutes: number) {
  const localMs = timestampMs + offsetMinutes * MS_PER_MINUTE;
  const d = new Date(localMs);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth();
  const date = d.getUTCDate();
  const dayOfWeek = d.getUTCDay();
  const hours = d.getUTCHours();
  const minutes = d.getUTCMinutes();
  const seconds = d.getUTCSeconds();

  return {
    dateShort: `${WEEKDAY_SHORT[dayOfWeek]}, ${MONTH_SHORT[month]} ${date}, ${year}`,
    dateLong: `${WEEKDAY_NAMES[dayOfWeek]}, ${MONTH_NAMES[month]} ${date}, ${year}`,
    time24: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
    tzLabel: formatUtcOffsetLabel(offsetMinutes),
    year,
    month,
    date,
    dayOfWeek,
    hours,
    minutes,
    seconds,
  };
}

export interface ComputeUnitOptions {
  offsetMinutes?: number;
  weekStartDay?: WeekStartDay;
  birthDate?: string | null;
  customColor?: string | null;
}

/**
 * Pure UTC-safe calculation for any time unit at an absolute UTC epoch timestamp,
 * shifted strictly by `offsetMinutes`. Never calls local timezone getters.
 */
export function computeUnitSnapshot(
  unitId: TimeUnitId,
  timestampMs: number,
  options: ComputeUnitOptions = {},
): UnitSnapshot {
  const meta = TIME_UNITS_META[unitId];
  const offsetMinutes = options.offsetMinutes ?? 0;
  const weekStartDay: WeekStartDay = options.weekStartDay === 1 ? 1 : 0;
  const safeBirth = isValidBirthDate(options.birthDate) || DEFAULT_BIRTH_DATE;
  const effectiveColor = isValidHexColor(options.customColor) || meta.baseColor;

  const localMs = timestampMs + offsetMinutes * MS_PER_MINUTE;
  const localDate = new Date(localMs);

  const year = localDate.getUTCFullYear();
  const month = localDate.getUTCMonth();
  const date = localDate.getUTCDate();
  const dayOfWeek = localDate.getUTCDay();
  const hours = localDate.getUTCHours();
  const minutes = localDate.getUTCMinutes();
  const seconds = localDate.getUTCSeconds();
  const ms = localDate.getUTCMilliseconds();

  const clampPct = (val: number) => Math.max(0, Math.min(100, val));

  let details: TimeDetails;
  let title = meta.title;

  switch (unitId) {
    case 'second': {
      const totalMs = MS_PER_SECOND;
      const elapsedMs = ms;
      const remainingMs = totalMs - elapsedMs;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'ms_only'),
        remaining: formatDuration(remainingMs, 'ms_only'),
        period: `Second :${String(seconds).padStart(2, '0')}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'minute': {
      const totalMs = MS_PER_MINUTE;
      const elapsedMs = seconds * MS_PER_SECOND + ms;
      const remainingMs = totalMs - elapsedMs;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 's'),
        remaining: formatDuration(remainingMs, 's'),
        period: `Minute :${String(minutes).padStart(2, '0')}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'hour': {
      const totalMs = MS_PER_HOUR;
      const elapsedMs = minutes * MS_PER_MINUTE + seconds * MS_PER_SECOND + ms;
      const remainingMs = totalMs - elapsedMs;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs),
        remaining: formatDuration(remainingMs),
        period: `${String(hours).padStart(2, '0')}:00 – ${String((hours + 1) % 24).padStart(2, '0')}:00`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'heartbeat': {
      const totalMs = 800;
      const elapsedMs = ((timestampMs % totalMs) + totalMs) % totalMs;
      const remainingMs = totalMs - elapsedMs;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: `${elapsedMs}ms`,
        remaining: `${remainingMs}ms`,
        period: 'Systole / Diastole (~75 BPM)',
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'day': {
      const start = Date.UTC(year, month, date);
      const end = Date.UTC(year, month, date + 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs),
        remaining: formatDuration(remainingMs),
        period: `${WEEKDAY_SHORT[dayOfWeek]}, ${MONTH_SHORT[month]} ${date}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'daylight': {
      const startOfYear = Date.UTC(year, 0, 1);
      const dayOfYear = Math.floor((localMs - startOfYear) / MS_PER_DAY) + 1;
      const sunlightHours = 12 + 3 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 80));
      const sunriseHour = 12 - sunlightHours / 2;
      const sunsetHour = 12 + sunlightHours / 2;
      const currentHour = hours + minutes / 60 + seconds / 3600;
      const totalMs = sunlightHours * MS_PER_HOUR;

      let elapsedMs = 0;
      if (currentHour >= sunsetHour) {
        elapsedMs = totalMs;
      } else if (currentHour > sunriseHour) {
        elapsedMs = (currentHour - sunriseHour) * MS_PER_HOUR;
      }
      const remainingMs = Math.max(0, totalMs - elapsedMs);
      const isNight = currentHour < sunriseHour || currentHour > sunsetHour;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'hm'),
        remaining: formatDuration(remainingMs, 'hm'),
        period: isNight
          ? `Night · ~${sunlightHours.toFixed(1)}h daylight`
          : `${formatHourMin(sunriseHour)} – ${formatHourMin(sunsetHour)}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'week': {
      let daysToSubtract = dayOfWeek - weekStartDay;
      if (daysToSubtract < 0) daysToSubtract += 7;
      const start = Date.UTC(year, month, date - daysToSubtract);
      const end = start + 7 * MS_PER_DAY;
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      const startDate = new Date(start);
      const endDate = new Date(end - 1);
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs),
        remaining: formatDuration(remainingMs),
        period: `${MONTH_SHORT[startDate.getUTCMonth()]} ${startDate.getUTCDate()} – ${MONTH_SHORT[endDate.getUTCMonth()]} ${endDate.getUTCDate()}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'moon': {
      const synodicMonth = 29.53058867 * MS_PER_DAY;
      const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
      const elapsedMs = (((timestampMs - knownNewMoon) % synodicMonth) + synodicMonth) % synodicMonth;
      const remainingMs = synodicMonth - elapsedMs;
      const pct = clampPct((elapsedMs / synodicMonth) * 100);

      let phase = 'New Moon';
      if (pct > 2 && pct < 23) phase = 'Waxing Crescent';
      else if (pct >= 23 && pct < 27) phase = 'First Quarter';
      else if (pct >= 27 && pct < 48) phase = 'Waxing Gibbous';
      else if (pct >= 48 && pct < 52) phase = 'Full Moon';
      else if (pct >= 52 && pct < 73) phase = 'Waning Gibbous';
      else if (pct >= 73 && pct < 77) phase = 'Last Quarter';
      else if (pct >= 77 && pct < 98) phase = 'Waning Crescent';

      details = {
        percentage: pct,
        elapsed: `${(elapsedMs / MS_PER_DAY).toFixed(1)}d`,
        remaining: `${(remainingMs / MS_PER_DAY).toFixed(1)}d`,
        period: phase,
        raw: { totalMs: synodicMonth, elapsedMs, remainingMs },
      };
      break;
    }
    case 'month': {
      const start = Date.UTC(year, month, 1);
      const end = Date.UTC(year, month + 1, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      const daysInMonth = Math.round(totalMs / MS_PER_DAY);
      title = `${MONTH_NAMES[month]} ${year}`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs),
        remaining: formatDuration(remainingMs),
        period: `${MONTH_NAMES[month]} ${year} (${daysInMonth} days)`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'quarter': {
      const q = Math.floor(month / 3) + 1;
      const start = Date.UTC(year, (q - 1) * 3, 1);
      const end = Date.UTC(year, q * 3, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      title = `Q${q} ${year} Progress`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'hm'),
        remaining: formatDuration(remainingMs, 'hm'),
        period: `Quarter ${q} · ${year}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'season': {
      let seasonName = 'Winter';
      let startMonth = 11;
      let startYear = year;
      let endMonth = 2;
      let endYear = year + 1;
      if (month >= 2 && month <= 4) {
        seasonName = 'Spring';
        startMonth = 2;
        endMonth = 5;
        startYear = year;
        endYear = year;
      } else if (month >= 5 && month <= 7) {
        seasonName = 'Summer';
        startMonth = 5;
        endMonth = 8;
        startYear = year;
        endYear = year;
      } else if (month >= 8 && month <= 10) {
        seasonName = 'Autumn';
        startMonth = 8;
        endMonth = 11;
        startYear = year;
        endYear = year;
      } else if (month < 2) {
        startMonth = 11;
        endMonth = 2;
        startYear = year - 1;
        endYear = year;
      }
      const start = Date.UTC(startYear, startMonth, 1);
      const end = Date.UTC(endYear, endMonth, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      title = `${seasonName} Progress`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'hm'),
        remaining: formatDuration(remainingMs, 'hm'),
        period: `${seasonName} ${year} (Meteorological)`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'year': {
      const start = Date.UTC(year, 0, 1);
      const end = Date.UTC(year + 1, 0, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      const dayOfYear = Math.floor(elapsedMs / MS_PER_DAY) + 1;
      const totalDays = Math.round(totalMs / MS_PER_DAY);
      title = `${year} Year Progress`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'hm'),
        remaining: formatDuration(remainingMs, 'hm'),
        period: `Day ${dayOfYear} of ${totalDays} · ${year}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'decade': {
      const startDecade = Math.floor(year / 10) * 10;
      const start = Date.UTC(startDecade, 0, 1);
      const end = Date.UTC(startDecade + 10, 0, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      title = `${startDecade}s Decade Progress`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: formatDuration(elapsedMs, 'hm'),
        remaining: formatDuration(remainingMs, 'hm'),
        period: `${startDecade} – ${startDecade + 9}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'century': {
      const centuryStart = Math.floor(year / 100) * 100;
      const start = Date.UTC(centuryStart, 0, 1);
      const end = Date.UTC(centuryStart + 100, 0, 1);
      const totalMs = end - start;
      const elapsedMs = localMs - start;
      const remainingMs = totalMs - elapsedMs;
      const centuryNum = Math.floor(year / 100) + 1;
      const ord = centuryNum === 21 ? 'st' : centuryNum === 22 ? 'nd' : centuryNum === 23 ? 'rd' : 'th';
      title = `${centuryNum}${ord} Century Progress`;
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: `${Math.floor(elapsedMs / (MS_PER_DAY * 365.2425))} yrs`,
        remaining: `${Math.floor(remainingMs / (MS_PER_DAY * 365.2425))} yrs`,
        period: `${centuryStart} – ${centuryStart + 99}`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
    case 'life': {
      const [by, bm, bd] = safeBirth.split('-').map(Number);
      const birthMs = Date.UTC(by, bm - 1, bd);
      const endMs = Date.UTC(by + LIFE_BASELINE_YEARS, bm - 1, bd);
      const totalMs = endMs - birthMs;
      const elapsedMs = localMs - birthMs;
      const remainingMs = Math.max(0, totalMs - elapsedMs);
      const ageYears = Math.max(0, elapsedMs / (MS_PER_DAY * 365.2425));
      const remYears = Math.max(0, remainingMs / (MS_PER_DAY * 365.2425));
      details = {
        percentage: clampPct((elapsedMs / totalMs) * 100),
        elapsed: `${ageYears.toFixed(1)} yrs`,
        remaining: `${remYears.toFixed(1)} yrs`,
        period: `Age ${ageYears.toFixed(1)} · ${LIFE_BASELINE_YEARS}y baseline`,
        raw: { totalMs, elapsedMs, remainingMs },
      };
      break;
    }
  }

  return {
    id: unitId,
    label: meta.label,
    title,
    section: meta.section,
    sectionLabel: SECTION_META[meta.section].label,
    color: effectiveColor,
    gridRows: meta.gridRows,
    gridCols: meta.gridCols,
    pixelLegend: meta.pixelLegend,
    year,
    ...details,
  };
}

export function computeScaleSnapshots(
  scale: SectionId | 'all',
  timestampMs: number,
  options: ComputeUnitOptions = {},
): UnitSnapshot[] {
  const ids =
    scale === 'all'
      ? (['year', 'month', 'week', 'day', 'hour', 'decade'] as TimeUnitId[])
      : TIME_UNIT_IDS.filter((id) => TIME_UNITS_META[id].section === scale);
  return ids.map((id) => computeUnitSnapshot(id, timestampMs, options));
}
