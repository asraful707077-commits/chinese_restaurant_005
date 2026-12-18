import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { AtmosphereId, DesignSystemConfig, ThemePreference } from '../types';

export interface AtmosphereMeta {
  id: AtmosphereId;
  label: string;
  chineseLabel: string;
  timeRange: string;
  moodLine: string;
  heroTitle: string;
  heroSubtitle: string;
  serviceCallout: string;
  swatchPrimary: string;
  swatchAccent: string;
  isDark: boolean;
  heroOverlayOpacity: number;
}

export const ATMOSPHERE_META: Record<AtmosphereId, AtmosphereMeta> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    chineseLabel: '晨露',
    timeRange: '5:00 AM – 11:59 AM',
    moodLine: 'Celadon Mist · Quiet broth & first-flush tea',
    heroTitle: 'First light over warm porcelain and delicate steam.',
    heroSubtitle:
      'Morning dim sum folded to eighteen pleats, pre-Qingming Dragon Well steeped at seventy-eight degrees, and crystal lotus broths drawn slowly through the night.',
    serviceCallout: 'Morning Tea & Dim Sum Service begins 10:30 AM Sunday · 11:30 AM Tue–Sat',
    swatchPrimary: '#f5f3ee',
    swatchAccent: '#214e3f',
    isDark: false,
    heroOverlayOpacity: 0.38,
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    chineseLabel: '午阳',
    timeRange: '12:00 PM – 4:59 PM',
    moodLine: 'Kiln & Apricot · Hand-pulled silk noodles & wok flame',
    heroTitle: 'Sunlit limestone, toasted sesame, and roaring wok hei.',
    heroSubtitle:
      'Midday tables gather around glossy hand-pulled wheat ribbons, crisp-bottomed wagyu shengjianbao, and heirloom fried rice perfumed with wild olive leaf.',
    serviceCallout: 'Express Courtyard Lunch & Online Pickup active now',
    swatchPrimary: '#f4efe6',
    swatchAccent: '#a94426',
    isDark: false,
    heroOverlayOpacity: 0.38,
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    chineseLabel: '暮茶',
    timeRange: '5:00 PM – 7:59 PM',
    moodLine: 'Oolong Dusk · Tea-smoked duck & amber lantern warmth',
    heroTitle: 'Amber dusk settling across lacquered duck and smoked plum.',
    heroSubtitle:
      'As bamboo shadows lengthen over the courtyard pond, camphor smoke lifts from our forty-eight-hour duck beneath soft alabaster pendants.',
    serviceCallout: 'Golden Hour Tasting seating 5:00 PM – 7:30 PM',
    swatchPrimary: '#1c1419',
    swatchAccent: '#cf8250',
    isDark: true,
    heroOverlayOpacity: 0.42,
  },
  night: {
    id: 'night',
    label: 'Night',
    chineseLabel: '夜玉',
    timeRange: '8:00 PM – 4:59 AM',
    moodLine: 'Ink & Jade Nocturne · Late supper & aged rice wine',
    heroTitle: 'Midnight quiet carved from slate, celadon, and aged Shaoxing.',
    heroSubtitle:
      'An intimate nocturnal dining room for slow-braised short rib, black-pepper Miyazaki ribeye, and ten-year Huadiao wine poured beside misty glass.',
    serviceCallout: 'Late Courtyard Supper served until 11:00 PM Friday & Saturday',
    swatchPrimary: '#0b1211',
    swatchAccent: '#d5b882',
    isDark: true,
    heroOverlayOpacity: 0.46,
  },
};

const STORAGE_KEY = 'suyan_theme_preference_v1';

export function detectLocalAtmosphere(date = new Date()): AtmosphereId {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 20) return 'evening';
  return 'night';
}

interface ThemeContextValue {
  preference: ThemePreference;
  atmosphere: AtmosphereId;
  meta: AtmosphereMeta;
  design?: DesignSystemConfig;
  localTimeLabel: string;
  setPreference: (pref: ThemePreference) => void;
  setLiveDesign: (design?: DesignSystemConfig) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ThemePreference | null;
      if (saved && ['auto', 'morning', 'afternoon', 'evening', 'night'].includes(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'auto';
  });

  const [design, setLiveDesign] = useState<DesignSystemConfig | undefined>(undefined);
  const [detected, setDetected] = useState<AtmosphereId>(() => detectLocalAtmosphere());
  const [localTimeLabel, setLocalTimeLabel] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const atmosphere: AtmosphereId = preference === 'auto' ? detected : preference;

  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setDetected(detectLocalAtmosphere(now));
      setLocalTimeLabel(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };

    const interval = window.setInterval(syncClock, 60_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Dynamically apply database-backed Design & Theme Editor CSS variables to the live storefront
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-atmosphere', atmosphere);
    const customTokens = design?.themes?.[atmosphere];
    const isDark = customTokens ? customTokens.isDark : ATMOSPHERE_META[atmosphere].isDark;

    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');

    if (customTokens) {
      root.style.setProperty('--bg-canvas', customTokens.bgCanvas);
      root.style.setProperty('--bg-surface', customTokens.bgSurface);
      root.style.setProperty('--bg-elevated', customTokens.bgElevated);
      root.style.setProperty('--ink-primary', customTokens.inkPrimary);
      root.style.setProperty('--ink-secondary', customTokens.inkSecondary);
      root.style.setProperty('--ink-muted', customTokens.inkMuted);
      root.style.setProperty('--accent-primary', customTokens.accentPrimary);
      root.style.setProperty('--accent-primary-hover', customTokens.accentHover);
      root.style.setProperty('--accent-on-primary', customTokens.accentOnPrimary);
      root.style.setProperty('--accent-tint', customTokens.accentTint);
      root.style.setProperty('--border-hairline', customTokens.borderHairline);
      root.style.setProperty('--border-strong', customTokens.borderStrong);
      root.style.setProperty('--nav-solid', customTokens.navSolid);
    }

    if (design) {
      root.style.setProperty('--card-radius', `${design.cardRadius}px`);
      root.style.setProperty('--button-radius', `${design.buttonRadius}px`);
    }
  }, [atmosphere, design]);

  const meta = useMemo<AtmosphereMeta>(() => {
    const base = ATMOSPHERE_META[atmosphere];
    const custom = design?.themes?.[atmosphere];
    if (!custom) return base;
    return {
      ...base,
      heroTitle: custom.heroTitle || base.heroTitle,
      heroSubtitle: custom.heroSubtitle || base.heroSubtitle,
      serviceCallout: custom.serviceCallout || base.serviceCallout,
      swatchPrimary: custom.bgCanvas || base.swatchPrimary,
      swatchAccent: custom.accentPrimary || base.swatchAccent,
      isDark: custom.isDark,
      heroOverlayOpacity: custom.heroOverlayOpacity ?? base.heroOverlayOpacity,
    };
  }, [atmosphere, design]);

  const setPreference = (pref: ThemePreference) => {
    setPreferenceState(pref);
    try {
      window.localStorage.setItem(STORAGE_KEY, pref);
    } catch {
      // Ignore storage access errors
    }
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      atmosphere,
      meta,
      design,
      localTimeLabel,
      setPreference,
      setLiveDesign,
    }),
    [preference, atmosphere, meta, design, localTimeLabel]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
