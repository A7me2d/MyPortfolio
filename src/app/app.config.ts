import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { TitleStrategy, provideRouter, withInMemoryScrolling } from '@angular/router';
import { appRoutes } from './app.routes';
import { TranslationService } from './services/translation.service';
import { TranslatedTitleStrategy } from './translated-title.strategy';

/** Longest the first paint waits for the dictionary before showing the page anyway. */
const TRANSLATION_TIMEOUT_MS = 3000;

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection(),
    provideHttpClient(),
    provideAppInitializer(() => {
      const { ready } = inject(TranslationService);
      return Promise.race([ready, new Promise<void>(resolve => setTimeout(resolve, TRANSLATION_TIMEOUT_MS))]);
    }),
    { provide: TitleStrategy, useExisting: TranslatedTitleStrategy },
    provideRouter(
      appRoutes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled'
      })
    )
  ]
};
