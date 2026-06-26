import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [ThemeService] });
    service = TestBed.inject(ThemeService);
  });

  it('should default to light mode', () => {
    expect(service.isDarkMode()).toBe(false);
  });

  it('should toggle to dark mode', () => {
    service.toggle();
    expect(service.isDarkMode()).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');
  });

  it('should toggle back to light mode', () => {
    service.toggle();
    service.toggle();
    expect(service.isDarkMode()).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('should persist dark mode on init', () => {
    localStorage.setItem('theme', 'dark');
    const freshService = new ThemeService();
    expect(freshService.isDarkMode()).toBe(true);
  });
});
