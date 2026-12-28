import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { ButtonDirective } from '../../../shared/button/button.directive';
import { TranslatePipe } from '../../../shared/i18n/translate.pipe';
import { FounderModelComponent } from './founder-model/founder-model.component';
import { MochiPairingComponent } from './mochi-pairing/mochi-pairing.component';
import { openzeroSteps } from './openzero-steps.data';

/**
 * How Openzero works, step by step. Where there is room, the section stays in view while scrolling
 * moves through the steps (the `scene` variants in tailwind.config.js). Everywhere else the same
 * markup is a plain list of cards.
 */
@Component({
  selector: 'app-openzero-story',
  imports: [ButtonDirective, TranslatePipe, FounderModelComponent, MochiPairingComponent],
  templateUrl: './openzero-story.component.html',
  host: { class: 'block' }
})
export class OpenzeroStoryComponent implements AfterViewInit, OnDestroy {
  readonly steps = openzeroSteps;
  readonly activeStep = signal(0);

  private readonly story = viewChild.required<ElementRef<HTMLElement>>('story');
  private readonly founder = viewChild.required(FounderModelComponent);
  private readonly zone = inject(NgZone);
  private frame: number | null = null;

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.scheduleUpdate, { passive: true });
      window.addEventListener('resize', this.scheduleUpdate, { passive: true });
      this.scheduleUpdate();
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.scheduleUpdate);
    window.removeEventListener('resize', this.scheduleUpdate);
    if (this.frame !== null) cancelAnimationFrame(this.frame);
  }

  /** Scrolls to the middle of a step; the scroll position is what selects it. */
  goToStep(index: number): void {
    const bounds = this.story().nativeElement.getBoundingClientRect();
    const distance = Math.max(0, bounds.height - window.innerHeight);
    window.scrollTo({
      top: window.scrollY + bounds.top + distance * (index + 0.5) / this.steps.length,
      behavior: 'smooth'
    });
  }

  /** The router would read the bare `#` link as another page, so move there by hand. */
  skipStory(event: MouseEvent): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const next = document.getElementById('home-story');
    if (!next) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'start' });
  }

  private readonly scheduleUpdate = (): void => {
    this.frame ??= requestAnimationFrame(() => {
      this.frame = null;
      this.update();
    });
  };

  private update(): void {
    const story = this.story().nativeElement;
    const bounds = story.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
      this.founder().pause();
      return;
    }

    const distance = Math.max(1, bounds.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    this.activeStep.set(Math.min(this.steps.length - 1, Math.floor(progress * this.steps.length)));
    // Changes on every frame of a scroll, so it skips Angular.
    story.style.setProperty('--story-progress', String(progress));
    this.founder().play(progress);
  }
}
