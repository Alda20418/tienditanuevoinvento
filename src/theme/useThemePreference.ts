import { useEffect, useState } from 'react';

export type ThemePreference = 'auto' | 'light' | 'dark';

const STORAGE_KEY = 'tienda_theme_preference';

function readStoredPreference(): ThemePreference {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark' || val === 'auto') {
      return val;
    }
  } catch {
    // Ignore storage restriction
  }
  return 'auto';
}

function applyThemeToDocument(preference: ThemePreference): 'light' | 'dark' {
  const root = document.documentElement;
  const systemDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  const resolved: 'light' | 'dark' =
    preference === 'auto' ? (systemDark ? 'dark' : 'light') : preference;

  if (preference === 'auto') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', preference);
  }
  root.style.colorScheme = resolved;
  return resolved;
}

export function useThemePreference() {
  const [preference, setPreference] = useState<ThemePreference>(() => readStoredPreference());
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(() =>
    applyThemeToDocument(readStoredPreference())
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Ignore storage restriction
    }
    setResolvedTheme(applyThemeToDocument(preference));

    if (preference !== 'auto' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setResolvedTheme(applyThemeToDocument('auto'));
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [preference]);

  return {
    preference,
    resolvedTheme,
    setPreference,
  };
}
