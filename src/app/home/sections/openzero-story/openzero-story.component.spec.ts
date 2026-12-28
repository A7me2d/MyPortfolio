import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslationService } from '../../../services/translation.service';
import { OpenzeroStoryComponent } from './openzero-story.component';

describe('OpenzeroStoryComponent', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [{ provide: TranslationService, useValue: { lang$: of('en'), getTranslation: (key: string) => key } }]
  }));

  it('advances the chapter even when the 3D canvas has no width', () => {
    let draw: FrameRequestCallback | undefined;
    spyOn(window, 'requestAnimationFrame').and.callFake(callback => {
      draw = callback;
      return 1;
    });
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const story = host.querySelector<HTMLElement>('section')!;
    const canvas = host.querySelector('canvas')!;
    spyOnProperty(canvas, 'clientWidth', 'get').and.returnValue(0);
    spyOn(story, 'getBoundingClientRect').and.returnValue(
      new DOMRect(0, -window.innerHeight, 800, 3 * window.innerHeight)
    );

    draw?.(0);
    fixture.detectChanges();

    expect([...story.querySelectorAll('ol > li')].map(step => step.hasAttribute('data-active')))
      .toEqual([false, false, false, true, false, false]);
    expect(host.querySelectorAll('nav button')[3].getAttribute('aria-current')).toBe('step');
    expect(story.style.getPropertyValue('--story-progress')).toBe('0.5');
    fixture.destroy();
  });

  it('keeps each step\'s text and picture together', () => {
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.detectChanges();

    const steps = [...(fixture.nativeElement as HTMLElement).querySelectorAll('ol > li')];
    expect(steps.length).toBe(6);
    for (const step of steps) {
      expect(step.querySelector('figure img')).not.toBeNull();
      expect(step.querySelector('h3')?.textContent?.trim()).toBeTruthy();
    }
    expect(steps[1].querySelector('h3')?.textContent).toContain('openzero.steps.plan.title');
    fixture.destroy();
  });

  it('scrolls to the middle of the chosen step', () => {
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    spyOn(host.querySelector('section')!, 'getBoundingClientRect').and.returnValue(
      new DOMRect(0, 100 - window.scrollY, 800, window.innerHeight + 600)
    );
    const scrollTo = spyOn(window, 'scrollTo') as unknown as jasmine.Spy;

    host.querySelectorAll<HTMLButtonElement>('nav button')[2].click();

    expect(scrollTo).toHaveBeenCalledOnceWith({ top: 350, behavior: 'smooth' });
    fixture.destroy();
  });
});
