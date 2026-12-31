import { useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { AppSettings, SectionId, Theme, TimeUnitId } from '../types';
import { DEFAULT_PROGRESS_CONFIGS } from '../config/progressConfig';
import { DEFAULT_BIRTH_DATE } from '../utils/timeMath';
import { parseDeepLink } from '../utils/deepLinks';

const defaultAppSettings: AppSettings = {
  theme: 'dark',
  weekStartDay: 0,
  visualizationMode: 'bars',
  updateIntervalMs: 100,
  customColors: {},
  globalDecimalPlaces: 2,
  decimalPlaceOverrides: {},
  birthDate: DEFAULT_BIRTH_DATE,
  timezone: 'auto',
  hiddenUnits: [],
  hiddenSections: [],
};

export const useAppSettings = () => {
  const [storedSettings, setSettings] = useLocalStorage<AppSettings>('temporalFluxSettings', (() => {
    if (typeof window !== 'undefined') {
      const urlState = parseDeepLink(window.location.pathname, window.location.search);
      const storedThemeKey = localStorage.getItem('theme') as Theme | null;
      let initialTheme: Theme = 'dark';
      if (urlState.theme) {
        initialTheme = urlState.theme;
      } else if (storedThemeKey === 'light' || storedThemeKey === 'dark') {
        initialTheme = storedThemeKey;
      }
      return {
        ...defaultAppSettings,
        theme: initialTheme,
        visualizationMode: urlState.mode || defaultAppSettings.visualizationMode,
        timezone: urlState.tz || defaultAppSettings.timezone,
        weekStartDay: urlState.weekStart ?? defaultAppSettings.weekStartDay,
        birthDate: urlState.birth || defaultAppSettings.birthDate,
      };
    }
    return defaultAppSettings;
  })());

  const settings: AppSettings = {
    ...defaultAppSettings,
    ...storedSettings,
    customColors: storedSettings?.customColors || {},
    decimalPlaceOverrides: storedSettings?.decimalPlaceOverrides || {},
    birthDate: storedSettings?.birthDate || DEFAULT_BIRTH_DATE,
    timezone: storedSettings?.timezone || 'auto',
    hiddenUnits: Array.isArray(storedSettings?.hiddenUnits) ? storedSettings.hiddenUnits : [],
    hiddenSections: Array.isArray(storedSettings?.hiddenSections) ? storedSettings.hiddenSections : [],
  };

  // Apply URL overrides on initial load only (subsequent URL changes flow via App.tsx)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlState = parseDeepLink(window.location.pathname, window.location.search);
    setSettings((prev) => {
      const base = { ...defaultAppSettings, ...prev };
      let changed = false;
      const next = { ...base };
      if (urlState.mode && urlState.mode !== base.visualizationMode) {
        next.visualizationMode = urlState.mode;
        changed = true;
      }
      if (urlState.theme && urlState.theme !== base.theme) {
        next.theme = urlState.theme;
        changed = true;
      }
      if (urlState.tz && urlState.tz !== base.timezone) {
        next.timezone = urlState.tz;
        changed = true;
      }
      if (urlState.weekStart !== null && urlState.weekStart !== base.weekStartDay) {
        next.weekStartDay = urlState.weekStart;
        changed = true;
      }
      if (urlState.birth && urlState.birth !== base.birthDate) {
        next.birthDate = urlState.birth;
        changed = true;
      }
      if (urlState.color && urlState.item && base.customColors[urlState.item] !== urlState.color) {
        next.customColors = { ...base.customColors, [urlState.item]: urlState.color };
        changed = true;
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply theme class and mobile status-bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('theme', settings.theme);
    } catch {
      // Ignore storage errors
    }
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', settings.theme === 'dark' ? '#000000' : '#F8FAFC');
    }
  }, [settings.theme]);

  const updateSetting = useCallback(
    <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
      setSettings((prev) => ({ ...defaultAppSettings, ...prev, [key]: value }));
    },
    [setSettings],
  );

  const updateColor = useCallback(
    (unitId: TimeUnitId, colorHex: string) => {
      setSettings((prev) => {
        const base = { ...defaultAppSettings, ...prev };
        return {
          ...base,
          customColors: { ...base.customColors, [unitId]: colorHex },
        };
      });
    },
    [setSettings],
  );

  const updateDecimalOverride = useCallback(
    (unitId: TimeUnitId, value: number | null) => {
      setSettings((prev) => {
        const base = { ...defaultAppSettings, ...prev };
        const nextOverrides = { ...base.decimalPlaceOverrides };
        if (value === null || Number.isNaN(value)) {
          delete nextOverrides[unitId];
        } else {
          nextOverrides[unitId] = Math.max(0, Math.min(12, value));
        }
        return { ...base, decimalPlaceOverrides: nextOverrides };
      });
    },
    [setSettings],
  );

  const toggleUnitVisibility = useCallback(
    (unitId: TimeUnitId) => {
      setSettings((prev) => {
        const base = { ...defaultAppSettings, ...prev };
        const current = Array.isArray(base.hiddenUnits) ? base.hiddenUnits : [];
        const next = current.includes(unitId) ? current.filter((id) => id !== unitId) : [...current, unitId];
        return { ...base, hiddenUnits: next };
      });
    },
    [setSettings],
  );

  const toggleSectionVisibility = useCallback(
    (sectionId: SectionId) => {
      setSettings((prev) => {
        const base = { ...defaultAppSettings, ...prev };
        const current = Array.isArray(base.hiddenSections) ? base.hiddenSections : [];
        const next = current.includes(sectionId) ? current.filter((s) => s !== sectionId) : [...current, sectionId];
        return { ...base, hiddenSections: next };
      });
    },
    [setSettings],
  );

  const showAllCards = useCallback(() => {
    setSettings((prev) => ({
      ...defaultAppSettings,
      ...prev,
      hiddenUnits: [],
      hiddenSections: [],
    }));
  }, [setSettings]);

  const hideAllCards = useCallback(() => {
    setSettings((prev) => ({
      ...defaultAppSettings,
      ...prev,
      hiddenSections: ['micro', 'cyclical', 'macro', 'mega'],
    }));
  }, [setSettings]);

  const showCategoryCards = useCallback(
    (sectionId: SectionId) => {
      const ids = DEFAULT_PROGRESS_CONFIGS.filter((c) => c.section === sectionId).map((c) => c.id);
      setSettings((prev) => {
        const base = { ...defaultAppSettings, ...prev };
        return {
          ...base,
          hiddenSections: base.hiddenSections.filter((s) => s !== sectionId),
          hiddenUnits: base.hiddenUnits.filter((u) => !ids.includes(u)),
        };
      });
    },
    [setSettings],
  );

  const resetColors = useCallback(() => {
    setSettings((prev) => ({ ...defaultAppSettings, ...prev, customColors: {} }));
  }, [setSettings]);

  const resetAllSettings = useCallback(() => {
    setSettings({ ...defaultAppSettings, theme: 'dark' });
  }, [setSettings]);

  return {
    settings,
    updateSetting,
    updateColor,
    updateDecimalOverride,
    toggleUnitVisibility,
    toggleSectionVisibility,
    showAllCards,
    hideAllCards,
    showCategoryCards,
    resetColors,
    resetAllSettings,
  };
};
