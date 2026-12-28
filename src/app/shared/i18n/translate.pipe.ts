import { ChangeDetectorRef, Pipe, PipeTransform, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslationService } from '../../services/translation.service';

/** Text from the dictionaries in `assets/i18n`, redrawn when the language changes: `{{ 'home.welcome' | t }}`. */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly translations = inject(TranslationService);

  constructor() {
    const view = inject(ChangeDetectorRef);
    this.translations.lang$.pipe(takeUntilDestroyed()).subscribe(() => view.markForCheck());
  }

  transform(key: string): string {
    return this.translations.getTranslation(key);
  }
}
