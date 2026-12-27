import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/** The colours of each theme are in `src/styles.scss`; the names are under `themes` in the dictionaries. */
export const THEMES = ['midnight', 'emerald', 'sunset', 'rose', 'light'] as const;
export type Theme = (typeof THEMES)[number];

const STORAGE_KEY = 'preferredTheme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly current = signal<Theme>(this.readSaved());

  constructor() {
    this.root.dataset['theme'] = this.current();
  }

  use(theme: Theme): void {
    this.current.set(theme);
    this.root.dataset['theme'] = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage can be blocked by the browser; the choice then lasts for this visit only.
    }
  }

  private readSaved(): Theme {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return THEMES.find(theme => theme === saved) ?? 'midnight';
    } catch {
      return 'midnight';
    }
  }
}
