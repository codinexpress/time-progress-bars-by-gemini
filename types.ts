import React from 'react';

export type Theme = 'light' | 'dark';
export type WeekStartDay = 0 | 1; // 0 for Sunday, 1 for Monday
export type VisualizationMode = 'bars' | 'orbits' | 'pixels' | 'spiral' | 'hourglass' | 'radialSlice';

export type TimeUnitId =
  | 'second' | 'minute' | 'hour' | 'heartbeat'
  | 'day' | 'daylight' | 'week' | 'moon'
  | 'month' | 'quarter' | 'year' | 'season'
  | 'decade' | 'century' | 'life';

export type SectionId = 'micro' | 'cyclical' | 'macro' | 'mega';
export type ScaleFilter = 'all' | SectionId;

export type NavTab = 'overview' | 'customize' | 'community' | 'about';
export type CustomizeSubTab = 'general' | 'visibility' | 'colors' | 'precision';
export type CommunitySubTab = 'discussion' | 'ratings';
export type ActiveTab = NavTab | 'visualizations' | 'settings' | 'colors' | 'comments' | 'feedback';

export type ShareIntent = 'exact' | 'unit' | 'overview';

export interface DeepLinkState {
  tab: NavTab;
  customizeSubTab: CustomizeSubTab;
  communitySubTab: CommunitySubTab;
  item: TimeUnitId | null;
  scale: ScaleFilter;
  mode: VisualizationMode | null;
  theme: Theme | null;
  tz: string | null;
  weekStart: WeekStartDay | null;
  birth: string | null;
  color: string | null;
  focus: boolean;
  v: string | null;
}

export interface TimeDetails {
  percentage: number;
  elapsed: string;
  remaining: string;
  period: string;
  raw?: {
    totalMs: number;
    elapsedMs: number;
    remainingMs: number;
  };
}

export interface IconProps {
  className?: string;
  color?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
  filled?: boolean;
}

export interface BaseVisualizationProps {
  label: string;
  percentage: number;
  details: Omit<TimeDetails, 'percentage' | 'raw'>;
  icon: React.ReactNode;
  textColor?: string;
  mainValueColor?: string;
  isMaximized?: boolean;
  sizeClassName?: string;
  decimalPlaces: number;
}

export interface ProgressBarProps extends BaseVisualizationProps {
  barColor?: string;
  trailColor?: string;
  showPercentageText?: boolean;
}

export interface TimeOrbitProps extends BaseVisualizationProps {
  orbitColor?: string;
  planetColor?: string;
}

export interface PixelGridProps extends BaseVisualizationProps {
  pixelColor?: string;
  emptyPixelColor?: string;
  gridRows?: number;
  gridCols?: number;
  legend?: string;
}

export interface TimeSpiralProps extends BaseVisualizationProps {
  spiralColor?: string;
  trackColor?: string;
}

export interface HourglassProps extends BaseVisualizationProps {
  sandColor?: string;
  frameColor?: string;
}

export interface RadialSliceProps extends BaseVisualizationProps {
  sliceColor?: string;
  trackColor?: string;
}

export interface ProgressItemConfig {
  id: TimeUnitId;
  label: string;
  section: SectionId;
  getDetails: (date: Date, weekStartDay: WeekStartDay, birthDate?: string) => TimeDetails;
  icon: (props: IconProps) => React.ReactNode;
  baseColor: string;
  description?: string;
  gridConfig?: { rows: number; cols: number };
  pixelGridLegend?: string;
}

export interface CurrentTimeDisplayProps {
  currentTime: Date;
  timezone?: string;
  visibleCount?: number;
  totalCount?: number;
}

export type CustomColors = {
  [key in TimeUnitId]?: string;
};

export type DecimalOverrides = {
  [key in TimeUnitId]?: number;
};

export interface AppSettings {
  theme: Theme;
  weekStartDay: WeekStartDay;
  visualizationMode: VisualizationMode;
  updateIntervalMs: number;
  customColors: CustomColors;
  globalDecimalPlaces: number;
  decimalPlaceOverrides: DecimalOverrides;
  birthDate: string;
  timezone: string;
  hiddenUnits: TimeUnitId[];
  hiddenSections: SectionId[];
}

export interface SettingsProps {
  settings: AppSettings;
  activeSubTab?: CustomizeSubTab;
  onSubTabChange?: (subTab: CustomizeSubTab) => void;
  onSettingChange: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onColorChange: (unitId: TimeUnitId, colorHex: string) => void;
  onResetColors: () => void;
  onResetAllSettings: () => void;
  onDecimalOverrideChange: (unitId: TimeUnitId, value: number | null) => void;
  onToggleUnitVisibility?: (unitId: TimeUnitId) => void;
  onToggleSectionVisibility?: (sectionId: SectionId) => void;
  onShowAllCards?: () => void;
  onHideAllCards?: () => void;
  onShowCategoryCards?: (sectionId: SectionId) => void;
}

export interface ColorCustomizerProps {
  progressConfigs: ReadonlyArray<ProgressItemConfig>;
  customColors: CustomColors;
  onColorChange: (unitId: TimeUnitId, colorHex: string) => void;
  onResetColors: () => void;
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export interface CommentData {
  comments: Comment[];
}

export interface RatingCounts {
  1: number;
  2: number;
  3: number;
  4: number;
  5: number;
}

export interface FeedbackData {
  likeCount: number;
  hasLiked: boolean;
  ratingCounts: RatingCounts;
  userRating: number;
}

export interface FeedbackSectionProps {
  feedbackData: FeedbackData;
  onLikeToggle: () => void;
  onRate: (rating: number) => void;
  isLoading: boolean;
  error: string | null;
  appTheme: Theme;
}

// API Key for keyvalue.immanuel.co
export const FEEDBACK_API_APP_KEY = 'fs04vuf5';
export const VISITOR_COUNT_KEY = 'temporalFluxVisitorCount';
export const LIKE_COUNT_KEY = 'temporalFluxLikeCount';
export const RATING_KEY_PREFIX = 'temporalFluxRating';

export const LOCAL_STORAGE_HAS_LIKED_KEY = 'temporalFlux_hasLiked';
export const LOCAL_STORAGE_USER_RATING_KEY = 'temporalFlux_userRating';
