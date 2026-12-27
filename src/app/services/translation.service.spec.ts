import { HttpClient, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TranslationService } from './translation.service';

describe('TranslationService', () => {
  let service: TranslationService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.removeItem('preferredLang');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TranslationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('keeps the most recently requested language when responses arrive out of order', () => {
    service.loadLanguage('ar');
    const englishRequest = http.expectOne('assets/i18n/en.json');
    const arabicRequest = http.expectOne('assets/i18n/ar.json');

    arabicRequest.flush({ greeting: 'أهلاً' });
    englishRequest.flush({ greeting: 'Hello' });

    expect(service.getCurrentLang()).toBe('ar');
    expect(service.getTranslation('greeting')).toBe('أهلاً');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('shares an in-flight request and caches a successful language response', () => {
    const languageChanges: string[] = [];
    const subscription = service.lang$.subscribe(lang => languageChanges.push(lang));
    service.loadLanguage('en');
    const englishRequest = http.expectOne('assets/i18n/en.json');
    englishRequest.flush({ greeting: 'Hello' });

    service.loadLanguage('en');
    http.expectNone('assets/i18n/en.json');

    expect(service.getTranslation('greeting')).toBe('Hello');
    expect(service.getCurrentLang()).toBe('en');
    expect(languageChanges).toEqual(['en', 'en']);
    subscription.unsubscribe();
  });

  it('restores the active language and direction when switching between cached locales', () => {
    http.expectOne('assets/i18n/en.json').flush({ greeting: 'Hello' });

    service.loadLanguage('ar');
    http.expectOne('assets/i18n/ar.json').flush({ greeting: 'أهلاً' });

    service.loadLanguage('en');
    http.expectNone('assets/i18n/en.json');
    expect(service.getCurrentLang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');

    service.loadLanguage('ar');
    http.expectNone('assets/i18n/ar.json');
    expect(service.getCurrentLang()).toBe('ar');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('does not replace the active language after a failed request and allows retry', () => {
    const errorSpy = spyOn(console, 'error');
    const englishRequest = http.expectOne('assets/i18n/en.json');
    englishRequest.flush({ greeting: 'Hello' });

    service.loadLanguage('ar');
    http.expectOne('assets/i18n/ar.json').flush(
      { message: 'Unavailable' },
      { status: 503, statusText: 'Service Unavailable' }
    );

    expect(service.getCurrentLang()).toBe('en');
    expect(service.getTranslation('greeting')).toBe('Hello');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');
    expect(errorSpy).toHaveBeenCalled();

    service.loadLanguage('ar');
    http.expectOne('assets/i18n/ar.json').flush({ greeting: 'أهلاً' });

    expect(service.getCurrentLang()).toBe('ar');
    expect(service.getTranslation('greeting')).toBe('أهلاً');
    expect(document.documentElement.dir).toBe('rtl');
  });

  it('starts in the saved language and reports when it is ready', async () => {
    http.expectOne('assets/i18n/en.json').flush({});
    localStorage.setItem('preferredLang', 'ar');
    const saved = new TranslationService(TestBed.inject(HttpClient), document);
    http.expectNone('assets/i18n/en.json');
    http.expectOne('assets/i18n/ar.json').flush({ greeting: 'أهلاً' });

    await saved.ready;
    expect(saved.getTranslation('greeting')).toBe('أهلاً');
    localStorage.removeItem('preferredLang');
  });

  it('falls back to English when the saved language cannot load at startup', async () => {
    spyOn(console, 'error');
    http.expectOne('assets/i18n/en.json').flush({});
    localStorage.setItem('preferredLang', 'ar');
    const saved = new TranslationService(TestBed.inject(HttpClient), document);
    http.expectOne('assets/i18n/ar.json').flush(null, { status: 503, statusText: 'Service Unavailable' });
    http.expectOne('assets/i18n/en.json').flush({ greeting: 'Hello' });

    await saved.ready;
    expect(saved.getCurrentLang()).toBe('en');
    expect(saved.getTranslation('greeting')).toBe('Hello');
    localStorage.removeItem('preferredLang');
  });

  it('returns the key when a translation is missing or is not a string', () => {
    http.expectOne('assets/i18n/en.json').flush({ nested: { count: 2 } });

    expect(service.getTranslation('missing.value')).toBe('missing.value');
    expect(service.getTranslation('nested.count')).toBe('nested.count');
  });
});
