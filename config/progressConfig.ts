import { ProgressItemConfig } from '../types';
import {
  getSecondDetails, getMinuteDetails, getHourDetails, getHeartbeatDetails,
  getDayDetails, getDaylightDetails, getWeekDetails, getMoonPhaseDetails,
  getMonthDetails, getQuarterDetails, getYearDetails, getSeasonDetails,
  getDecadeDetails, getCenturyDetails, getLifeDetails,
} from '../utils/timeUtils';
import { TIME_UNITS_META } from '../utils/timeMath';
import {
  SecondIcon, MinuteIcon, HourIcon, HeartPulseIcon,
  DayIcon, SunIcon, WeekIcon, MoonIcon,
  MonthIcon, QuarterIcon, YearIcon, SeasonIcon,
  DecadeIcon, CenturyIcon, LifeIcon,
} from '../components/Icons';

const makeConfig = (
  id: keyof typeof TIME_UNITS_META,
  getDetails: ProgressItemConfig['getDetails'],
  icon: ProgressItemConfig['icon'],
): ProgressItemConfig => {
  const meta = TIME_UNITS_META[id];
  return {
    id: meta.id,
    label: meta.label,
    section: meta.section,
    getDetails,
    icon,
    baseColor: meta.baseColor,
    description: meta.description,
    gridConfig: { rows: meta.gridRows, cols: meta.gridCols },
    pixelGridLegend: meta.pixelLegend,
  };
};

export const DEFAULT_PROGRESS_CONFIGS: ReadonlyArray<ProgressItemConfig> = [
  // Micro
  makeConfig('second', getSecondDetails, (props) => SecondIcon(props)),
  makeConfig('minute', getMinuteDetails, (props) => MinuteIcon(props)),
  makeConfig('hour', getHourDetails, (props) => HourIcon(props)),
  makeConfig('heartbeat', getHeartbeatDetails, (props) => HeartPulseIcon(props)),
  // Cyclical
  makeConfig('day', getDayDetails, (props) => DayIcon(props)),
  makeConfig('daylight', getDaylightDetails, (props) => SunIcon(props)),
  makeConfig('week', getWeekDetails, (props) => WeekIcon(props)),
  makeConfig('moon', getMoonPhaseDetails, (props) => MoonIcon(props)),
  // Macro
  makeConfig('month', getMonthDetails, (props) => MonthIcon(props)),
  makeConfig('quarter', getQuarterDetails, (props) => QuarterIcon(props)),
  makeConfig('year', getYearDetails, (props) => YearIcon(props)),
  makeConfig('season', getSeasonDetails, (props) => SeasonIcon(props)),
  // Mega
  makeConfig('decade', getDecadeDetails, (props) => DecadeIcon(props)),
  makeConfig('century', getCenturyDetails, (props) => CenturyIcon(props)),
  makeConfig('life', getLifeDetails, (props) => LifeIcon(props)),
];

export const CURATED_COLOR_PRESETS: ReadonlyArray<{ name: string; color: string }> = [
  { name: 'Sky', color: '#38bdf8' },
  { name: 'Teal', color: '#2dd4bf' },
  { name: 'Emerald', color: '#34d399' },
  { name: 'Lime', color: '#a3e635' },
  { name: 'Amber', color: '#fbbf24' },
  { name: 'Orange', color: '#fb923c' },
  { name: 'Rose', color: '#fb7185' },
  { name: 'Pink', color: '#f472b6' },
  { name: 'Violet', color: '#a78bfa' },
  { name: 'Indigo', color: '#818cf8' },
  { name: 'Crimson', color: '#f87171' },
  { name: 'Silver', color: '#cbd5e1' },
];
