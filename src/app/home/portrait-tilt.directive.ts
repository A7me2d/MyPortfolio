import { DestroyRef, Directive, ElementRef, NgZone, inject } from '@angular/core';

@Directive({ selector: '[appPortraitTilt]' })
export class PortraitTiltDirective {
  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    const zone = inject(NgZone);
    const destroy = inject(DestroyRef);
    const view = host.ownerDocument.defaultView;
    if (!view) return;

    const motion = view.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    let frame: number | null = null;
    let pointerX = 0;
    let pointerY = 0;

    const reset = (): void => {
      if (frame !== null) view.cancelAnimationFrame(frame);
      frame = null;
      host.style.removeProperty('--portrait-rotate-x');
      host.style.removeProperty('--portrait-rotate-y');
    };

    const move = (event: PointerEvent): void => {
      if (!motion.matches || event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame !== null) return;

      frame = view.requestAnimationFrame(() => {
        frame = null;
        const bounds = host.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const x = Math.max(-1, Math.min(1, 2 * (pointerX - bounds.left) / bounds.width - 1));
        const y = Math.max(-1, Math.min(1, 2 * (pointerY - bounds.top) / bounds.height - 1));
        host.style.setProperty('--portrait-rotate-x', `${-y * 10}deg`);
        host.style.setProperty('--portrait-rotate-y', `${x * 12}deg`);
      });
    };

    zone.runOutsideAngular(() => {
      host.addEventListener('pointermove', move, { passive: true });
      host.addEventListener('pointerleave', reset);
      host.addEventListener('pointercancel', reset);
      motion.addEventListener('change', reset);
    });

    destroy.onDestroy(() => {
      reset();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', reset);
      host.removeEventListener('pointercancel', reset);
      motion.removeEventListener('change', reset);
    });
  }
}
