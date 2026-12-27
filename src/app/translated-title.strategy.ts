import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslationService } from './services/translation.service';

/** Treats each route's `title` as a translation key and follows language changes. */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly translations = inject(TranslationService);
  private key?: string;

  constructor() {
    super();
    this.translations.lang$.subscribe(() => this.apply());
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.key = this.buildTitle(snapshot);
    this.apply();
  }

  private apply(): void {
    if (!this.key) return;
    const text = this.translations.getTranslation(this.key);
    if (text !== this.key) this.title.setTitle(text);
  }
}
