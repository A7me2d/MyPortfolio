import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { TranslationService } from '../../services/translation.service';
import { TranslatePipe } from './translate.pipe';

@Component({ imports: [TranslatePipe], template: `{{ 'home.welcome' | t }}` })
class PageComponent {}

describe('TranslatePipe', () => {
  it('redraws its text when the language changes and stops listening when destroyed', async () => {
    const language = new BehaviorSubject('en');
    TestBed.configureTestingModule({
      providers: [{
        provide: TranslationService,
        useValue: { lang$: language, getTranslation: (key: string) => `${language.value} ${key}` }
      }]
    });
    const fixture = TestBed.createComponent(PageComponent);
    fixture.autoDetectChanges();
    expect(fixture.nativeElement.textContent).toBe('en home.welcome');

    language.next('ar');
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toBe('ar home.welcome');

    fixture.destroy();
    expect(language.observed).toBeFalse();
  });
});
