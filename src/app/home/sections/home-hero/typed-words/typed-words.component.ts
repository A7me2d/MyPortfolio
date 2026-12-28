import { Component, DestroyRef, NgZone, computed, effect, inject, input, signal } from '@angular/core';

const TYPING = 100;
const ERASING = 50;
const PAUSE = 1000;

/**
 * Types each phrase, erases it and goes on to the next one. An invisible copy of the longest phrase
 * keeps its space, so typing never moves the content below.
 */
@Component({
  selector: 'app-typed-words',
  host: { class: 'grid' },
  template: `
    <span class="invisible col-start-1 row-start-1 min-w-0">{{ longest() }}|</span>
    <span class="col-start-1 row-start-1 min-w-0"><span
        class="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent rtl:bg-gradient-to-l">{{ text() }}</span><span
        class="ms-1.5 inline-block h-[1em] w-[3px] bg-accent-2 align-[-0.12em] motion-safe:animate-blink"></span></span>
  `
})
export class TypedWordsComponent {
  readonly words = input.required<readonly string[]>();
  readonly text = signal('');
  protected readonly longest = computed(() =>
    this.words().reduce((longest, word) => word.length > longest.length ? word : longest, ''));

  private readonly zone = inject(NgZone);
  private readonly reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const words = this.words();
      clearTimeout(this.timer);
      if (this.reduceMotion || !words.length) this.text.set(words[0] ?? '');
      else this.type(words, 0, 1);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Shows the first `length` letters of a phrase, then plans the next change. */
  private type(words: readonly string[], index: number, length: number, erasing = false): void {
    this.text.set(words[index].slice(0, length));

    let delay = erasing ? ERASING : TYPING;
    if (!erasing && length >= words[index].length) {
      erasing = true;
      delay = PAUSE;
    } else if (erasing && length === 0) {
      erasing = false;
      delay = TYPING;
      index = (index + 1) % words.length;
    }
    // Outside the zone, so a letter redraws this line and not the whole site.
    this.zone.runOutsideAngular(() => {
      this.timer = setTimeout(() => this.type(words, index, length + (erasing ? -1 : 1), erasing), delay);
    });
  }
}
