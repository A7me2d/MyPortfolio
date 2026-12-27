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
          useValue: { lang$: languageChanges.asObservable(), getTranslation: (key: string) => key }
        },
        { provide: ViewportScroller, useValue: { scrollToPosition: jasmine.createSpy('scrollToPosition') } }
      ]
    });
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('renders every section straight away, with one main heading and no video for reduced motion', () => {
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('app-home-hero')).not.toBeNull();
    expect(page.querySelector('app-openzero-story')).not.toBeNull();
    expect(page.querySelector('#sectionthree')).not.toBeNull();
    expect(page.querySelectorAll('h1').length).toBe(1);
    expect(page.querySelectorAll('video').length).toBe(0);
    expect(TestBed.inject(ViewportScroller).scrollToPosition).toHaveBeenCalledWith([0, 0]);
  });

  it('follows language changes and stops listening when destroyed', () => {
    languageChanges.next('ar');
    fixture.detectChanges();

    const typing = (fixture.nativeElement as HTMLElement).querySelector('.typing-effect');
    expect(typing?.getAttribute('dir')).toBe('rtl');
    expect(typing?.textContent).toContain('مهندس واجهات أمامية');

    fixture.destroy();
    expect(languageChanges.observed).toBeFalse();
  });
});
