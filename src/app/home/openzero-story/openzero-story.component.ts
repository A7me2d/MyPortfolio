import { AfterViewInit, Component, ElementRef, Input, NgZone, OnDestroy, ViewChild, inject } from '@angular/core';
import type { OpenzeroFounderScene } from './founder.scene';
import { openzeroSteps } from './openzero-steps.data';

@Component({
  selector: 'app-openzero-story',
  standalone: true,
  templateUrl: './openzero-story.component.html',
  styleUrl: './openzero-story.component.scss',
  host: { class: 'block' }
})
export class OpenzeroStoryComponent implements AfterViewInit, OnDestroy {
  @Input() currentLang = 'en';
  @ViewChild('openzeroStory') private openzeroStory?: ElementRef<HTMLElement>;
  @ViewChild('founderCanvas') private founderCanvas?: ElementRef<HTMLCanvasElement>;

  readonly steps = openzeroSteps;

  private readonly zone = inject(NgZone);
  private founderScene?: OpenzeroFounderScene;
  private founderLoadAttempted = false;
  private founderProgress = 0;
  private founderFrame: number | null = null;
  private onScreen = false;
  private frame: number | null = null;
  private destroyed = false;

  continueToHome(event: MouseEvent): void {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const next = this.openzeroStory?.nativeElement.ownerDocument.getElementById('sectionthree');
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'start' });
  }

  /** Scrolls to the middle of a step; the scroll position is what selects it. */
  goToStep(index: number): void {
    const section = this.openzeroStory?.nativeElement;
    if (!section) return;
    const bounds = section.getBoundingClientRect();
    const distance = Math.max(0, bounds.height - window.innerHeight);
    window.scrollTo({
      top: window.scrollY + bounds.top + distance * (index + 0.5) / this.steps.length,
      behavior: 'smooth'
    });
  }

  private readonly scheduleFrame = (): void => {
    if (this.frame !== null) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = null;
      if (!this.destroyed) this.updateOpenzeroScene();
    });
  };

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.scheduleFrame, { passive: true });
      window.addEventListener('resize', this.scheduleFrame, { passive: true });
      window.addEventListener('pointermove', this.followPointer, { passive: true });
      this.scheduleFrame();
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopFounder();
    this.founderScene?.dispose();
    if (typeof window === 'undefined') return;
    window.removeEventListener('scroll', this.scheduleFrame);
    window.removeEventListener('resize', this.scheduleFrame);
    window.removeEventListener('pointermove', this.followPointer);
    if (this.frame !== null) window.cancelAnimationFrame(this.frame);
  }

  private updateOpenzeroScene(): void {
    const section = this.openzeroStory?.nativeElement;
    if (!section) return;

    const bounds = section.getBoundingClientRect();
    this.onScreen = bounds.bottom > 0 && bounds.top < window.innerHeight;
    if (!this.onScreen) {
      this.stopFounder();
      return;
    }

    const distance = Math.max(1, bounds.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    const stepCount = this.steps.length;
    const step = String(Math.min(stepCount - 1, Math.floor(progress * stepCount)));
    section.dataset['step'] = step;
    section.querySelectorAll('.openzero-step').forEach((item, index) =>
      item.classList.toggle('is-active', index === Number(step)));
    section.querySelectorAll('.openzero-progress button').forEach((button, index) => {
      if (index === Number(step)) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    section.style.setProperty('--story-progress', String(progress));
    this.founderProgress = progress;
    this.startFounder();
  }

  private readonly followPointer = (event: PointerEvent): void => {
    const canvas = this.founderCanvas?.nativeElement;
    if (!canvas || !this.founderScene || !this.onScreen || event.pointerType !== 'mouse') return;
    const bounds = canvas.getBoundingClientRect();
    this.founderScene.lookToward(
      (event.clientX - bounds.left - bounds.width / 2) / (window.innerWidth / 2),
      (event.clientY - bounds.top - bounds.height / 2) / (window.innerHeight / 2)
    );
  };

  /** Animates the mascot while the story is on screen and its canvas is shown. */
  private startFounder(): void {
    const canvas = this.founderCanvas?.nativeElement;
    if (!canvas || !canvas.clientWidth) return;
    if (this.founderScene) {
      if (this.founderFrame === null) this.founderFrame = window.requestAnimationFrame(this.animateFounder);
      return;
    }
    if (this.founderLoadAttempted) return;

    this.founderLoadAttempted = true;
    void import('./founder.scene').then(({ OpenzeroFounderScene }) => {
      if (this.destroyed) return;
      this.founderScene = new OpenzeroFounderScene(canvas);
      if (this.onScreen) this.startFounder();
    }).catch(() => {
      this.founderScene?.dispose();
      this.founderScene = undefined;
    });
  }

  private stopFounder(): void {
    if (this.founderFrame !== null) window.cancelAnimationFrame(this.founderFrame);
    this.founderFrame = null;
  }

  private readonly animateFounder = (time: number): void => {
    this.founderFrame = null;
    // A hidden canvas (small screen, reduced motion) draws nothing and ends the loop.
    if (this.destroyed || !this.founderScene?.render(this.founderProgress, time)) return;
    this.founderCanvas?.nativeElement.parentElement?.classList.add('has-founder-model');
    this.founderFrame = window.requestAnimationFrame(this.animateFounder);
  };
}
