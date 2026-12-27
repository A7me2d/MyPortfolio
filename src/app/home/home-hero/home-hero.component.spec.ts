import { fakeAsync, tick } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { Subject } from 'rxjs';
import { TranslationService } from '../../services/translation.service';
import { HomeHeroComponent } from './home-hero.component';

describe('HomeHeroComponent typing lifecycle', () => {
  let languageChanges: Subject<string>;
  let component: HomeHeroComponent;

  beforeEach(() => {
    languageChanges = new Subject<string>();
    const translations = {
      lang$: languageChanges.asObservable(),
      getTranslation: (key: string) => key
    } as TranslationService;
    const zone = {
      run: <T>(work: () => T): T => work(),
      runOutsideAngular: <T>(work: () => T): T => work()
    } as NgZone;
    component = new HomeHeroComponent(translations, zone);
  });

  afterEach(() => component.ngOnDestroy());

  it('starts typing when the first language event arrives and cancels prior timers on language changes', fakeAsync(() => {
    languageChanges.next('en');
    expect(component.currentText).toBe('F');
    tick(50);
    languageChanges.next('ar');
    expect(component.currentText).toBe('م');
    tick(50);
    languageChanges.next('en');
    expect(component.currentText).toBe('F');
    tick(99);
    expect(component.currentText).toBe('F');
    tick(1);
    expect(component.currentText).toBe('Fr');
  }));

  it('unsubscribes and clears the active typing timer when destroyed', fakeAsync(() => {
    languageChanges.next('en');
    tick(25);
    expect((component as any).typingTimerIds.length).toBe(1);
    component.ngOnDestroy();
    expect((component as any).typingTimerIds.length).toBe(0);
    languageChanges.next('ar');
    tick(500);
    expect(component.currentLang).toBe('en');
    expect(component.currentText).toBe('F');
  }));
});
