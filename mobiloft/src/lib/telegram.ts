// Telegram Mini App SDK integration with safe fallbacks (so it works in any browser)

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready?: () => void;
        expand?: () => void;
        setHeaderColor?: (color: string) => void;
        setBackgroundColor?: (color: string) => void;
        setBottomBarColor?: (color: string) => void;
        HapticFeedback?: {
          impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
          selectionChanged: () => void;
          notificationOccurred: (type: 'success' | 'warning' | 'error') => void;
        };
        colorScheme?: 'light' | 'dark';
        themeParams?: Record<string, string>;
        initData?: string;
        initDataUnsafe?: Record<string, unknown>;
        version?: string;
        platform?: string;
      };
    };
  }
}

let initialized = false;

export const initTelegram = () => {
  if (initialized) return;
  initialized = true;
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    try {
      tg.ready?.();
      tg.expand?.();
      tg.setHeaderColor?.('#020204');
      tg.setBackgroundColor?.('#020204');
      tg.setBottomBarColor?.('#020204');
    } catch {
      /* noop */
    }
  } catch {
    /* noop */
  }
};

export const isTelegram = (): boolean => Boolean(window.Telegram?.WebApp);

export type HapticStyle =
  | 'light'
  | 'medium'
  | 'heavy'
  | 'rigid'
  | 'soft'
  | 'error'
  | 'warning'
  | 'success'
  | 'selection';

export const haptic = (style: HapticStyle = 'light') => {
  try {
    const tg = window.Telegram?.WebApp;
    if (tg?.HapticFeedback) {
      const impact: Record<string, 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'> = {
        light: 'light',
        medium: 'medium',
        heavy: 'heavy',
        rigid: 'rigid',
        soft: 'soft',
      };
      if (style === 'selection') {
        tg.HapticFeedback.selectionChanged();
        return;
      }
      if (style === 'success' || style === 'warning' || style === 'error') {
        tg.HapticFeedback.notificationOccurred(style);
        return;
      }
      tg.HapticFeedback.impactOccurred(impact[style] ?? 'light');
      return;
    }
  } catch {
    /* noop */
  }
  // Fallback: vibration API
  try {
    if (navigator.vibrate) {
      const map: Record<HapticStyle, number | number[]> = {
        light: 8,
        medium: 18,
        heavy: 30,
        rigid: 12,
        soft: 6,
        selection: 5,
        success: [10, 30, 10],
        warning: [20, 40, 20],
        error: [40, 30, 40, 30, 40],
      };
      navigator.vibrate(map[style] ?? 10);
    }
  } catch {
    /* noop */
  }
};

export const getTelegramTheme = (): { colorScheme: 'light' | 'dark' } => {
  try {
    return {
      colorScheme: window.Telegram?.WebApp?.colorScheme === 'light' ? 'light' : 'dark',
    };
  } catch {
    return { colorScheme: 'dark' };
  }
};
