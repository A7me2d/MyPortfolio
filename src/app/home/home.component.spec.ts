import { NgZone } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { TranslationService } from '../services/translation.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let languageChanges: Subject<string>;
  let fixture: ComponentFixture<HomeComponent> | undefined;
  let component: HomeComponent | undefined;

  function preferReducedMotion(value: boolean): void {
    spyOn(window, 'matchMedia').and.returnValue({ matches: value } as MediaQueryList);
  }

  function createComponent(): HomeComponent {
    const translationService = {
      lang$: languageChanges.asObservable(),
      getTranslation: (key: string) => key
    } as TranslationService;
    const viewportScroller = {
      scrollToPosition: jasmine.createSpy('scrollToPosition')
    } as unknown as ViewportScroller;
    const zone = {
      run: <T>(work: () => T): T => work(),
      runOutsideAngular: <T>(work: () => T): T => work()
    } as NgZone;

    return new HomeComponent(viewportScroller, translationService, zone);
  }

  beforeEach(() => {
    languageChanges = new Subject<string>();
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        {
          provide: TranslationService,
          useValue: {
            lang$: languageChanges.asObservable(),
            getTranslation: (key: string) => key
          }
        },
        {
          provide: ViewportScroller,
          useValue: { scrollToPosition: jasmine.createSpy('scrollToPosition') }
        }
      ]
    });
  });

  afterEach(() => {
    fixture?.destroy();
    component?.ngOnDestroy();
  });

  it('renders immediately and remains visible after the first language event', fakeAsync(() => {
    preferReducedMotion(true);
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('#home')).not.toBeNull();
    expect(page.querySelector('.loading-container')).toBeNull();
    expect(page.querySelector('iframe[src*="lottie"]')).toBeNull();
    expect(page.querySelectorAll('video').length).toBe(0);
    tick(5000);
    expect(page.querySelector('#home')).not.toBeNull();

    fixture.destroy();
    fixture = undefined;
  }));

  it('updates the rendered typing language and direction after an asynchronous language event', async () => {
    preferReducedMotion(true);
    fixture = TestBed.createComponent(HomeComponent);
    fixture.autoDetectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const typing = page.querySelector<HTMLElement>('.typing-effect');
    expect(typing?.getAttribute('lang')).toBe('en');
    expect(typing?.getAttribute('dir')).toBe('ltr');

    fixture.ngZone!.run(() => setTimeout(() => languageChanges.next('ar'), 0));
    await fixture.whenStable();

    expect(typing?.getAttribute('lang')).toBe('ar');
    expect(typing?.getAttribute('dir')).toBe('rtl');
    expect(typing?.textContent).toContain('مطوّر Full-Stack متخصص في Angular');
  });

  it('starts after a late language event and cancels prior typing timers on rapid changes', fakeAsync(() => {
    preferReducedMotion(false);
    const instance = createComponent();
    component = instance;

    expect(instance.currentLang).toBe('en');
    expect(instance.currentText).toBe('');
    tick(5000);
    expect(instance.currentText).toBe('');

    languageChanges.next('en');
    expect(instance.currentText).toBe('A');
    tick(50);

    languageChanges.next('ar');
    expect(instance.currentText).toBe('م');
    tick(50);

    languageChanges.next('en');
    expect(instance.currentLang).toBe('en');
    expect(instance.currentText).toBe('A');
    tick(99);
    expect(instance.currentText).toBe('A');
    tick(1);
    expect(instance.currentText).toBe('An');

    instance.ngOnDestroy();
    component = undefined;
  }));

  it('unsubscribes and clears the active typing timer when destroyed', fakeAsync(() => {
    preferReducedMotion(false);
    const instance = createComponent();
    component = instance;

    languageChanges.next('en');
    tick(25);
    expect((instance as any).typingTimerIds.length).toBe(1);
    const textAtDestroy = instance.currentText;

    instance.ngOnDestroy();
    expect((instance as any).typingTimerIds.length).toBe(0);
    component = undefined;

    languageChanges.next('ar');
    tick(500);

    expect(instance.currentLang).toBe('en');
    expect(instance.currentText).toBe(textAtDestroy);
    expect(textAtDestroy).toBe('A');
  }));

  it('removes scroll and resize listeners and cancels queued animation frames on destroy', () => {
    preferReducedMotion(true);
    const pendingFrames = new Map<number, FrameRequestCallback>();
    let nextFrameId = 0;
    const requestFrame = spyOn(window, 'requestAnimationFrame').and.callFake(callback => {
      const id = ++nextFrameId;
      pendingFrames.set(id, callback);
      return id;
    });
    const cancelFrame = spyOn(window, 'cancelAnimationFrame').and.callFake(id => {
      pendingFrames.delete(id);
    });
    const addListener = spyOn(window, 'addEventListener').and.callThrough();
    const removeListener = spyOn(window, 'removeEventListener').and.callThrough();

    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const instance = fixture.componentInstance as any;
    instance.reduceMotion = false;
    const scrollListener = instance.onWindowScroll as EventListener;
    const resizeListener = instance.onWindowResize as EventListener;

    expect(addListener).toHaveBeenCalledWith('scroll', scrollListener, { passive: true });
    expect(addListener).toHaveBeenCalledWith('resize', resizeListener, { passive: true });

    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(requestFrame).toHaveBeenCalledTimes(2);
    const frameIds = Array.from(pendingFrames.keys());
    expect(frameIds.length).toBe(2);

    fixture.destroy();
    fixture = undefined;

    expect(removeListener).toHaveBeenCalledWith('scroll', scrollListener);
    expect(removeListener).toHaveBeenCalledWith('resize', resizeListener);
    frameIds.forEach(frameId => expect(cancelFrame).toHaveBeenCalledWith(frameId));
    expect(pendingFrames.size).toBe(0);

    window.dispatchEvent(new Event('scroll'));
    window.dispatchEvent(new Event('resize'));
    expect(requestFrame).toHaveBeenCalledTimes(2);
  });
});
