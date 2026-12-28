import { ViewportScroller } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { TranslationService } from '../services/translation.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let languageChanges: BehaviorSubject<string>;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(() => {
    spyOn(window, 'matchMedia').and.returnValue({
      matches: true, addEventListener: () => undefined, removeEventListener: () => undefined
    } as unknown as MediaQueryList);
    languageChanges = new BehaviorSubject('en');
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        {
          provide: TranslationService,
          useValue: { lang$: languageChanges.asObservable(), getTranslation: (key: string) => `${languageChanges.value} ${key}` }
        },
        { provide: ViewportScroller, useValue: { scrollToPosition: jasmine.createSpy('scrollToPosition') } }
      ]
    });
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('renders every section straight away, with one main heading', () => {
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-home-hero')).not.toBeNull();
    expect(page.querySelector('app-openzero-story')).not.toBeNull();
    expect(page.querySelector('app-home-closing')).not.toBeNull();
    // The Openzero section's "continue" link needs its target.
    expect(page.querySelector('#home-story')).not.toBeNull();
    expect(page.querySelectorAll('h1').length).toBe(1);
    expect(TestBed.inject(ViewportScroller).scrollToPosition).toHaveBeenCalledWith([0, 0]);
  });

  it('follows language changes and stops listening when destroyed', () => {
    languageChanges.next('ar');
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('ar home.iam');
    expect(page.querySelector('app-typed-words')?.textContent).toContain('ar home.role1');
    expect(page.querySelector('#home-story-title')?.textContent).toContain('ar home.storyTitle');

    fixture.destroy();
    expect(languageChanges.observed).toBeFalse();
  });
});
