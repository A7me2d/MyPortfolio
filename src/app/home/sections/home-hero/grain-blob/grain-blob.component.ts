import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, effect, inject, viewChild } from '@angular/core';
import { ThemeService } from '../../../../shared/theme/theme.service';
import { BlobPlace, BlobPointer, GrainBlob, Rgb } from './grain-blob';
import { SHAPES, sampleShape } from './grain-shapes';
import { ShapeShow } from './shape-show';

/** Tailwind's `lg` breakpoint: from here the text sits beside the blob instead of under it. */
const WIDE = 1024;
/** When frames take longer than this on average, the blob gets fewer grains. */
const SLOW_FRAME = 1 / 28;
const FEWEST_GRAINS = 30000;
/** Seconds after which a cursor that doesn't move no longer pushes grains away. */
const CURSOR_RESTS = 1;

/**
 * The lump of grains behind the Home hero. Moving through it knocks grains off, holding the mouse
 * button takes a piece that can be thrown, and a click or tap blasts a hole. It mends itself, and
 * while nobody touches it the grains form shapes.
 */
@Component({
  selector: 'app-grain-blob',
  standalone: true,
  host: { class: 'absolute inset-0 -z-10 block overflow-hidden', 'aria-hidden': 'true' },
  template: '<canvas #canvas class="block h-full w-full"></canvas>'
})
export class GrainBlobComponent implements AfterViewInit, OnDestroy {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private readonly zone = inject(NgZone);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private readonly show = new ShapeShow(SHAPES.length);
  private shapeIndex = -1;
  private blob?: GrainBlob;
  private observer?: IntersectionObserver;
  private resizeObserver?: ResizeObserver;
  /** The hero: the canvas is behind its text, so the pointer is followed on the whole section. */
  private area?: HTMLElement;

  private frame: number | null = null;
  private lastTime = 0;
  private clock = 6;
  private averageFrame = 1 / 60;
  private onScreen = false;
  private pointer: BlobPointer | null = null;
  private pointerStill = 0;
  private pointerTarget: { x: number; y: number } | null = null;
  private press: { x: number; y: number; time: number; held: boolean } | null = null;

  constructor() {
    effect(() => {
      this.theme.current();
      this.applyColors();
      if (this.reduceMotion) this.drawStill();
    });
  }

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      const canvas = this.canvas().nativeElement;
      try {
        this.blob = new GrainBlob(canvas, window.innerWidth < WIDE ? 45000 : 110000);
      } catch (error) {
        // Without WebGL the hero is simply its text on the page colour.
        console.warn(error);
        return;
      }
      this.applyColors();
      canvas.addEventListener('webglcontextlost', this.stop);

      if (this.reduceMotion) {
        this.blob.settle(this.clock);
        // Also draws the first picture.
        this.resizeObserver = new ResizeObserver(() => this.drawStill());
        this.resizeObserver.observe(this.host);
        return;
      }

      this.blob.scatter();
      this.area = this.host.parentElement ?? this.host;
      this.area.addEventListener('pointermove', this.onMove, { passive: true });
      this.area.addEventListener('pointerleave', this.onLeave);
      this.area.addEventListener('pointerdown', this.onDown);
      window.addEventListener('pointerup', this.onUp);
      window.addEventListener('pointercancel', this.onLeave);
      this.observer = new IntersectionObserver(entries => {
        this.onScreen = entries[entries.length - 1].isIntersecting;
        if (this.onScreen) this.start();
        else this.stop();
      });
      this.observer.observe(this.host);
    });
  }

  ngOnDestroy(): void {
    this.stop();
    this.observer?.disconnect();
    this.resizeObserver?.disconnect();
    this.area?.removeEventListener('pointermove', this.onMove);
    this.area?.removeEventListener('pointerleave', this.onLeave);
    this.area?.removeEventListener('pointerdown', this.onDown);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onLeave);
    this.blob?.dispose();
  }

  private start(): void {
    if (this.frame !== null || !this.blob) return;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.animate);
  }

  private readonly stop = (): void => {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  };

  private readonly animate = (now: number): void => {
    this.frame = requestAnimationFrame(this.animate);
    const elapsed = (now - this.lastTime) / 1000;
    const delta = Math.min(0.04, Math.max(0.001, elapsed));
    this.lastTime = now;
    this.clock += delta;
    this.movePointer(delta);

    const blob = this.blob!;
    if (this.press?.held) this.show.touch();
    this.show.update(delta);
    if (this.shapeIndex !== this.show.index) {
      this.shapeIndex = this.show.index;
      blob.setShape(sampleShape(SHAPES[this.shapeIndex], blob.count));
    }
    blob.shaped = this.show.amount;
    this.pointerStill += delta;
    const isPushing = this.press?.held || this.pointerStill < CURSOR_RESTS;
    blob.step(delta, this.clock, isPushing ? this.pointer : null);
    blob.draw(this.place());
    // Skips long pauses, such as a tab in the background.
    if (elapsed < 0.25) this.averageFrame += (elapsed - this.averageFrame) * 0.03;
    if (this.averageFrame > SLOW_FRAME && blob.active > FEWEST_GRAINS) {
      blob.active = Math.max(FEWEST_GRAINS, Math.round(blob.active * 0.7));
      this.averageFrame = 1 / 60;
    }
  };

  private drawStill(): void {
    this.blob?.draw(this.place());
  }

  /** Beside the text on wide screens (mirrored in Arabic), above it on small ones. */
  private place(): BlobPlace {
    const width = this.host.clientWidth, height = this.host.clientHeight;
    if (window.innerWidth >= WIDE) {
      const side = getComputedStyle(this.host).direction === 'rtl' ? 0.25 : 0.75;
      return { x: width * side, y: height * 0.51, radius: Math.min(width * 0.14, height * 0.25) };
    }
    const screen = Math.min(height, window.innerHeight);
    return { x: width / 2, y: screen * 0.3, radius: Math.min(width * 0.28, screen * 0.14) };
  }

  /** Eases toward the real pointer so its speed is smooth. */
  private movePointer(delta: number): void {
    const target = this.pointerTarget;
    if (!target) {
      this.pointer = null;
      return;
    }
    if (!this.pointer) {
      this.pointer = { ...target, vx: 0, vy: 0 };
      return;
    }
    const follow = 1 - Math.exp(-22 * delta);
    const moveX = (target.x - this.pointer.x) * follow, moveY = (target.y - this.pointer.y) * follow;
    this.pointer.x += moveX;
    this.pointer.y += moveY;
    this.pointer.vx = moveX / delta;
    this.pointer.vy = moveY / delta;
  }

  private locate(event: PointerEvent): { x: number; y: number } {
    const bounds = this.host.getBoundingClientRect(), place = this.place();
    return {
      x: (event.clientX - bounds.left - place.x) / place.radius,
      y: -(event.clientY - bounds.top - place.y) / place.radius
    };
  }

  private readonly onMove = (event: PointerEvent): void => {
    this.pointerTarget = this.locate(event);
    this.pointerStill = 0;
    if (this.blob!.covers(this.pointerTarget.x, this.pointerTarget.y)) this.show.touch();
    if (event.pointerType !== 'mouse' || this.press) return;
    const overBlob = !this.isControl(event) && this.blob!.covers(this.pointerTarget.x, this.pointerTarget.y);
    this.area!.style.cursor = overBlob ? 'grab' : '';
  };

  private readonly onDown = (event: PointerEvent): void => {
    if (event.button !== 0 || this.isControl(event)) return;
    const point = this.locate(event);
    if (!this.blob!.covers(point.x, point.y)) return;
    this.show.touch();
    // A finger also scrolls the page, so only a mouse or pen takes hold.
    const held = event.pointerType !== 'touch';
    this.press = { x: event.clientX, y: event.clientY, time: event.timeStamp, held };
    if (!held) return;
    this.pointerTarget = point;
    this.pointer ??= { ...point, vx: 0, vy: 0 };
    this.blob!.grab(point.x, point.y);
    this.area!.style.cursor = 'grabbing';
    // Dragging a piece must not select the text beside it.
    this.area!.style.userSelect = 'none';
  };

  private readonly onUp = (event: PointerEvent): void => {
    const press = this.press;
    if (press) {
      this.letGo();
      const isClick = event.timeStamp - press.time < 250 && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8;
      if (isClick) {
        const point = this.locate(event);
        this.blob!.burst(point.x, point.y);
      }
    }
    if (event.pointerType === 'touch') this.pointerTarget = null;
  };

  private readonly onLeave = (): void => {
    this.letGo();
    this.pointerTarget = null;
  };

  private letGo(): void {
    if (!this.press) return;
    if (this.press.held) this.blob!.release(this.pointer?.vx, this.pointer?.vy);
    this.press = null;
    this.area!.style.cursor = '';
    this.area!.style.userSelect = '';
  }

  private isControl(event: PointerEvent): boolean {
    return event.target instanceof Element && event.target.closest('a, button') !== null;
  }

  private applyColors(): void {
    if (!this.blob) return;
    const style = getComputedStyle(this.host);
    const color = (name: string) => style.getPropertyValue(name).trim().split(/\s+/).map(Number) as Rgb;
    this.blob.setColors({ base: color('--grain'), hot: color('--grain-hot'), dark: color('--grain-dark') });
  }
}
