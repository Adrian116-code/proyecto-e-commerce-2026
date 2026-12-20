import { Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'app-theme';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly mode = signal<ThemeMode>('system');
  private mediaQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  constructor() {
    this.mode.set(this.readSavedMode());
    this.applyTheme(this.mode());

    this.mediaQuery?.addEventListener('change', () => {
      if (this.mode() === 'system') {
        this.applyTheme('system');
      }
    });
  }

  setMode(mode: ThemeMode) {
    this.mode.set(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignora restricciones de almacenamiento del navegador
    }
    this.applyTheme(mode);
  }

  private readSavedMode(): ThemeMode {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch {
      // Ignora restricciones de almacenamiento del navegador
    }
    return 'system';
  }

  private applyTheme(mode: ThemeMode) {
    if (typeof document === 'undefined') return;
    const resolved: 'light' | 'dark' =
      mode === 'system' ? (this.mediaQuery?.matches ? 'dark' : 'light') : mode;

    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-bs-theme', resolved);
  }
}
