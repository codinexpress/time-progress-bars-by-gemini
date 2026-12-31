import { TimeDetails, WeekStartDay } from '../types';
import {
  DEFAULT_BIRTH_DATE,
  computeUnitSnapshot,
  formatDuration as formatDurationCore,
} from './timeMath';

export const formatDuration = formatDurationCore;

const toLocalSnapshot = (now: Date, unit: Parameters<typeof computeUnitSnapshot>[0], weekStartDay: WeekStartDay = 0, birthDate?: string): TimeDetails => {
  // Date passed from useTime is already adjusted to the target timezone's wall clock using browser local getters.
  // Re-interpret its wall-clock fields as UTC so computeUnitSnapshot produces exact matching boundaries.
  const wallClockAsUtcMs = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
    now.getMilliseconds(),
  );
  const snap = computeUnitSnapshot(unit, wallClockAsUtcMs, {
    offsetMinutes: 0,
    weekStartDay,
    birthDate: birthDate || DEFAULT_BIRTH_DATE,
  });
  return {
    percentage: snap.percentage,
    elapsed: snap.elapsed,
    remaining: snap.remaining,
    period: snap.period,
    raw: snap.raw,
  };
};

export const getSecondDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'second');
export const getHeartbeatDetails = (now: Date): TimeDetails => {
  const snap = computeUnitSnapshot('heartbeat', now.getTime(), { offsetMinutes: 0 });
  return { percentage: snap.percentage, elapsed: snap.elapsed, remaining: snap.remaining, period: snap.period, raw: snap.raw };
};
export const getMinuteDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'minute');
export const getHourDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'hour');
export const getDayDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'day');
export const getDaylightDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'daylight');
export const getWeekDetails = (now: Date, weekStartDay: WeekStartDay = 0): TimeDetails => toLocalSnapshot(now, 'week', weekStartDay);
export const getMoonPhaseDetails = (now: Date): TimeDetails => {
  const snap = computeUnitSnapshot('moon', now.getTime(), { offsetMinutes: 0 });
  return { percentage: snap.percentage, elapsed: snap.elapsed, remaining: snap.remaining, period: snap.period, raw: snap.raw };
};
export const getMonthDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'month');
export const getQuarterDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'quarter');
export const getYearDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'year');
export const getSeasonDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'season');
export const getDecadeDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'decade');
export const getCenturyDetails = (now: Date): TimeDetails => toLocalSnapshot(now, 'century');
export const getLifeDetails = (now: Date, _ws: WeekStartDay, birthDateStr?: string): TimeDetails =>
  toLocalSnapshot(now, 'life', _ws, birthDateStr);
