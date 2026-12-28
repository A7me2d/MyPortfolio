import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, inject, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import type { OpenzeroFounderScene } from './founder.scene';

/**
 * The Openzero mascot: a picture that a 3D model replaces where the scroll scene runs. The model's
 * code loads the first time it is needed.
 */
@Component({
  selector: 'app-founder-model',
  imports: [TranslatePipe],
  templateUrl: './founder-model.component.html',
  host: {
    class: 'relative isolate grid aspect-square w-[clamp(6.5rem,12vw,11rem)] place-items-center before:absolute before:inset-0 before:-z-10 before:rounded-full before:bg-[radial-gradient(ellipse,#8e3cf88c,#354bff3b_44%,transparent_72%)] scene-tight:w-[clamp(4.5rem,7vw,5.5rem)]'
  }
})
export class FounderModelComponent implements AfterViewInit, OnDestroy {
  /** Whether the model has been drawn and can take the picture's place. */
  protected readonly drawn = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private scene?: OpenzeroFounderScene;
  private loading = false;
  private onScreen = false;
  private destroyed = false;
  private progress = 0;
  private frame: number | null = null;

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() =>
      window.addEventListener('pointermove', this.followPointer, { passive: true }));
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.pause();
    this.scene?.dispose();
    window.removeEventListener('pointermove', this.followPointer);
  }

  /** Turns the model to its pose for this point of the story (0 to 1) and keeps it moving. */
  play(progress: number): void {
    this.progress = progress;
    this.onScreen = true;
    // The canvas has no size where the scroll scene doesn't run.
    if (!this.canvas().nativeElement.clientWidth) return;
    if (this.scene) this.frame ??= requestAnimationFrame(this.animate);
    else if (!this.loading) this.load();
  }

  pause(): void {
    this.onScreen = false;
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  private load(): void {
    this.loading = true;
    import('./founder.scene').then(({ OpenzeroFounderScene }) => {
      if (this.destroyed) return;
      this.scene = new OpenzeroFounderScene(this.canvas().nativeElement);
      if (this.onScreen) this.play(this.progress);
    }).catch(() => {
      // Without WebGL or the model's code, the picture stays.
    });
  }

  private readonly animate = (time: number): void => {
    this.frame = null;
    // A hidden canvas (the window became small) draws nothing and ends the loop.
    if (!this.scene?.render(this.progress, time)) return;
    this.drawn.set(true);
    this.frame = requestAnimationFrame(this.animate);
  };

  private readonly followPointer = (event: PointerEvent): void => {
    if (!this.scene || !this.onScreen || event.pointerType !== 'mouse') return;
    const bounds = this.canvas().nativeElement.getBoundingClientRect();
    this.scene.lookToward(
      (event.clientX - bounds.left - bounds.width / 2) / (window.innerWidth / 2),
      (event.clientY - bounds.top - bounds.height / 2) / (window.innerHeight / 2)
    );
  };
}
