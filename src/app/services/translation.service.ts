import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, finalize, shareReplay, tap } from 'rxjs';

type TranslationDictionary = Record<string, unknown>;

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private translations: TranslationDictionary = {};
  private currentLang = 'en';
  private langSubject = new BehaviorSubject<string>('en');
  private readonly translationCache = new Map<string, TranslationDictionary>();
  private readonly inFlightRequests = new Map<string, Observable<TranslationDictionary>>();
  private requestSequence = 0;
  private markReady!: () => void;
  lang$ = this.langSubject.asObservable();
  /** Settles once the first dictionary is active, or once loading one has failed. */
  readonly ready = new Promise<void>(resolve => this.markReady = resolve);

  constructor(
    private http: HttpClient,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.loadLanguage(this.getSavedLanguage());
  }

  loadLanguage(lang: string): void {
    const requestSequence = ++this.requestSequence;
    const cachedTranslations = this.translationCache.get(lang);

    if (cachedTranslations) {
      if (lang === this.currentLang && this.translations === cachedTranslations) {
        return;
      }
      this.activateLanguage(lang, cachedTranslations);
      return;
    }

    let request$ = this.inFlightRequests.get(lang);
    if (!request$) {
      let sharedRequest$: Observable<TranslationDictionary>;
      sharedRequest$ = this.http.get<TranslationDictionary>(`assets/i18n/${lang}.json`).pipe(
        tap(translations => this.translationCache.set(lang, translations)),
        finalize(() => {
          if (this.inFlightRequests.get(lang) === sharedRequest$) {
            this.inFlightRequests.delete(lang);
          }
        }),
        shareReplay({ bufferSize: 1, refCount: true })
      );
      this.inFlightRequests.set(lang, sharedRequest$);
      request$ = sharedRequest$;
    }

    request$.subscribe({
      next: translations => {
        if (requestSequence === this.requestSequence) {
          this.activateLanguage(lang, translations);
        }
      },
      error: error => {
        if (requestSequence === this.requestSequence) {
          console.error('Failed to load translations:', error);
          if (lang !== 'en' && !this.translationCache.size) {
            this.loadLanguage('en');
          } else {
            this.markReady();
          }
        }
      }
    });
  }

  getTranslation(key: string): string {
    const keys = key.split('.');
    let value: unknown = this.translations;
    for (const k of keys) {
      if (!value || typeof value !== 'object' || !(k in value)) {
        return key;
      }
      value = (value as TranslationDictionary)[k];
    }
    return typeof value === 'string' ? value : key;
  }

  getCurrentLang(): string {
    return this.currentLang;
  }

  private activateLanguage(lang: string, translations: TranslationDictionary): void {
    this.translations = translations;
    this.currentLang = lang;
    this.document.documentElement.setAttribute('lang', lang);
    this.document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    this.langSubject.next(lang);
    this.markReady();
  }

  private getSavedLanguage(): string {
    try {
      return localStorage.getItem('preferredLang') === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en'; // Storage can be blocked by browser privacy settings.
    }
  }
}
