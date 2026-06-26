import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private readonly darkMode = signal(false);
  readonly isDarkMode = this.darkMode.asReadonly();

  constructor() {
    const stored = localStorage.getItem('theme');
    if (stored === 'dark') {
      this.setDarkMode(true);
    }
  }

  toggle(): void {
    this.setDarkMode(!this.darkMode());
  }

  private setDarkMode(dark: boolean): void {
    this.darkMode.set(dark);
    document.body.classList.toggle('dark-theme', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }
}
