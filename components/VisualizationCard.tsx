import React, { useMemo } from 'react';
import { AppSettings, ProgressItemConfig, TimeUnitId, VisualizationMode } from '../types';
import ProgressBar from './ProgressBar';
import TimeOrbit from './TimeOrbit';
import PixelGrid from './PixelGrid';
import TimeSpiral from './TimeSpiral';
import Hourglass from './Hourglass';
import RadialSlice from './RadialSlice';
import { ExpandIcon, XMarkIcon, ShareIcon, EyeSlashIcon } from './Icons';

interface VisualizationCardProps {
  config: ProgressItemConfig;
  currentTime: Date;
  settings: AppSettings;
  onMaximize?: (id: TimeUnitId) => void;
  onClose?: () => void;
  onShare?: (config: ProgressItemConfig) => void;
  onHide?: (id: TimeUnitId) => void;
  isMaximized?: boolean;
}

const VIZ_COMPONENTS: Record<VisualizationMode, React.ComponentType<any>> = {
  bars: ProgressBar,
  orbits: TimeOrbit,
  pixels: PixelGrid,
  spiral: TimeSpiral,
  hourglass: Hourglass,
  radialSlice: RadialSlice,
};

const VisualizationCard: React.FC<VisualizationCardProps> = ({
  config,
  currentTime,
  settings,
  onMaximize,
  onClose,
  onShare,
  onHide,
  isMaximized = false,
}) => {
  const {
    visualizationMode,
    customColors,
    weekStartDay,
    theme,
    globalDecimalPlaces,
    decimalPlaceOverrides,
    birthDate,
  } = settings;

  const effectiveHexColor = customColors[config.id] || config.baseColor;
  const details = config.getDetails(currentTime, weekStartDay, birthDate);
  const decimalPlaces = decimalPlaceOverrides[config.id] ?? globalDecimalPlaces ?? 2;

  const colors = useMemo(() => {
    const isDark = theme === 'dark';
    return {
      primary: effectiveHexColor,
      emptyPixel: isDark ? `${effectiveHexColor}24` : `${effectiveHexColor}28`,
      generalText: 'text-[var(--fg-muted)]',
      orbitColor: isDark ? '#1f1f26' : '#e2e8f0',
      frameColor: isDark ? '#52525b' : '#94a3b8',
      trailColor: 'bg-[var(--track)]',
    };
  }, [effectiveHexColor, theme]);

  const maximizedSizeClass =
    'w-[62vmin] h-[62vmin] max-w-[290px] max-h-[290px] sm:max-w-[380px] sm:max-h-[380px]';

  const commonProps = {
    label: config.label,
    percentage: details.percentage,
    details: {
      elapsed: details.elapsed,
      remaining: details.remaining,
      period: details.period,
    },
    icon: config.icon({ className: 'w-4 h-4 sm:w-5 sm:h-5', color: colors.primary }),
    textColor: colors.generalText,
    mainValueColor: colors.primary,
    isMaximized,
    decimalPlaces,
  };

  const specificProps: Record<VisualizationMode, Record<string, any>> = {
    bars: {
      barColor: colors.primary,
      trailColor: colors.trailColor,
    },
    orbits: {
      planetColor: colors.primary,
      orbitColor: colors.orbitColor,
      sizeClassName: isMaximized ? maximizedSizeClass : undefined,
    },
    pixels: {
      pixelColor: colors.primary,
      emptyPixelColor: colors.emptyPixel,
      gridRows: config.gridConfig?.rows ?? 10,
      gridCols: config.gridConfig?.cols ?? 10,
      sizeClassName: isMaximized ? maximizedSizeClass : undefined,
      legend: config.pixelGridLegend,
    },
    spiral: {
      spiralColor: colors.primary,
      trackColor: colors.orbitColor,
      sizeClassName: isMaximized ? maximizedSizeClass : undefined,
    },
    hourglass: {
      sandColor: colors.primary,
      frameColor: colors.frameColor,
      sizeClassName: isMaximized ? maximizedSizeClass : undefined,
    },
    radialSlice: {
      sliceColor: colors.primary,
      trackColor: colors.orbitColor,
      sizeClassName: isMaximized ? maximizedSizeClass : undefined,
    },
  };

  const SelectedComponent = VIZ_COMPONENTS[visualizationMode];
  const modeProps = specificProps[visualizationMode] || {};

  const handleCardClick = () => {
    if (!isMaximized && onMaximize) {
      onMaximize(config.id);
    }
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isMaximized && onMaximize && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onMaximize(config.id);
    }
  };

  if (isMaximized) {
    return (
      <div className="w-full relative">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
        {SelectedComponent && <SelectedComponent {...commonProps} {...modeProps} />}
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      aria-label={`Inspect ${config.label} progress`}
      className="group relative w-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:border-[var(--accent)] transition-colors duration-200 cursor-pointer flex flex-col justify-between"
    >
      {/* Touch-friendly action buttons: visible softly on mobile, refined hover reveal on desktop */}
      <div
        className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 opacity-90 md:opacity-40 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {onHide && (
          <button
            type="button"
            onClick={() => onHide(config.id)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-subtle)] hover:text-amber-400 hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title={`Hide ${config.label}`}
            aria-label={`Hide ${config.label}`}
          >
            <EyeSlashIcon className="w-4 h-4" />
          </button>
        )}

        {onShare && (
          <button
            type="button"
            onClick={() => onShare(config)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-subtle)] hover:text-[var(--accent)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title={`Share ${config.label}`}
            aria-label={`Share ${config.label}`}
          >
            <ShareIcon className="w-4 h-4" />
          </button>
        )}

        {onMaximize && (
          <button
            type="button"
            onClick={() => onMaximize(config.id)}
            className="w-8 h-8 rounded-lg hidden sm:flex items-center justify-center text-[var(--fg-subtle)] hover:text-[var(--fg)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title={`Expand ${config.label}`}
            aria-label={`Expand ${config.label}`}
          >
            <ExpandIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {SelectedComponent && <SelectedComponent {...commonProps} {...modeProps} />}
    </div>
  );
};

export default VisualizationCard;
