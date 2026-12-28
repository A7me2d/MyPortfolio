import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { AppComponent } from './app.component';
import { TranslationService } from './services/translation.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent> | undefined;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('preferredLang');
    localStorage.removeItem('preferredTheme');

    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideZoneChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([], withDisabledInitialNavigation())
      ]
    });

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    fixture?.destroy();
    fixture = undefined;
    http.verify();
    localStorage.removeItem('preferredLang');
    localStorage.removeItem('preferredTheme');
    document.documentElement.setAttribute('lang', 'en');
    document.documentElement.setAttribute('dir', 'ltr');
  });

  it('renders the shell and refreshes its navigation after the Arabic response', async () => {
    fixture = TestBed.createComponent(AppComponent);
    fixture.autoDetectChanges();

    const englishRequest = http.expectOne('assets/i18n/en.json');
    fixture.ngZone!.run(() => setTimeout(() => englishRequest.flush({
      navbar: { home: 'Home' },
      footer: { developedBy: 'Built by', developerName: 'Ahmed Hany', copyright: 'Copyright' }
    }), 0));
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-navbar')).not.toBeNull();
    expect(root.querySelector('router-outlet')).not.toBeNull();
    expect(root.querySelector('app-footer')).not.toBeNull();

    const arabicToggle = Array.from(root.querySelectorAll<HTMLButtonElement>('app-navbar [role=group] button[aria-pressed]'))
      .find(button => button.textContent?.includes('العربية'));
    expect(arabicToggle).toBeDefined();
    arabicToggle!.click();

    const arabicRequest = http.expectOne('assets/i18n/ar.json');
    fixture.ngZone!.run(() => setTimeout(() => arabicRequest.flush({
      navbar: { home: 'الرئيسية' },
      footer: { developedBy: 'تم التطوير بواسطة', developerName: 'أحمد هاني', copyright: 'حقوق النشر' }
    }), 0));
    await fixture.whenStable();

    expect(root.querySelector('#primary-navigation li span')?.textContent?.trim()).toBe('الرئيسية');
    expect(arabicToggle!.getAttribute('aria-pressed')).toBe('true');
    expect(TestBed.inject(TranslationService).getTranslation('navbar.home')).toBe('الرئيسية');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
