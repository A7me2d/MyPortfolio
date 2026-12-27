import { TestBed } from '@angular/core/testing';
import { OpenzeroStoryComponent } from './openzero-story.component';

describe('OpenzeroStoryComponent', () => {
  it('advances the chapter even when the 3D canvas has no width', () => {
    let draw: FrameRequestCallback | undefined;
    spyOn(window, 'requestAnimationFrame').and.callFake(callback => {
      draw = callback;
      return 1;
    });
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const story = host.querySelector<HTMLElement>('.openzero-story')!;
    const canvas = host.querySelector('canvas')!;
    spyOnProperty(canvas, 'clientWidth', 'get').and.returnValue(0);
    spyOn(story, 'getBoundingClientRect').and.returnValue(
      new DOMRect(0, -window.innerHeight, 800, 3 * window.innerHeight)
    );

    draw?.(0);

    expect(story.dataset['step']).toBe('3');
    expect([...story.querySelectorAll('.openzero-step')].map(step => step.classList.contains('is-active')))
      .toEqual([false, false, false, true, false, false]);
    expect(story.style.getPropertyValue('--story-progress')).toBe('0.5');
    fixture.destroy();
  });

  it('keeps each step\'s text and picture together in both languages', () => {
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.componentRef.setInput('currentLang', 'ar');
    fixture.detectChanges();

    const steps = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.openzero-step')];
    expect(steps.length).toBe(6);
    for (const step of steps) {
      expect(step.querySelector('.openzero-shot img')).not.toBeNull();
      expect(step.querySelector('h3')?.textContent?.trim()).toBeTruthy();
    }
    expect(steps[1].querySelector('h3')?.textContent).toContain('خطّط');
    fixture.destroy();
  });

  it('scrolls to the middle of the chosen step', () => {
    const fixture = TestBed.createComponent(OpenzeroStoryComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    spyOn(host.querySelector('.openzero-story')!, 'getBoundingClientRect').and.returnValue(
      new DOMRect(0, 100 - window.scrollY, 800, window.innerHeight + 600)
    );
    const scrollTo = spyOn(window, 'scrollTo') as unknown as jasmine.Spy;

    host.querySelectorAll<HTMLButtonElement>('.openzero-progress button')[2].click();

    expect(scrollTo).toHaveBeenCalledOnceWith({ top: 350, behavior: 'smooth' });
    fixture.destroy();
  });
});
