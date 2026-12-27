import { ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { SocialLinksComponent } from '../../shared/social-links/social-links.component';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { TranslationService } from '../../services/translation.service';

/** Tailwind's `lg` breakpoint: below it the text sits under the video instead of beside it. */
const wideViewport = 1024;

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [CommonModule, RouterLink, SocialLinksComponent],
  templateUrl: './home-hero.component.html',
  host: { class: 'relative isolate block' },
  changeDetection: ChangeDetectionStrategy.Eager
})
export class HomeHeroComponent implements OnInit, OnDestroy {
  @ViewChild('backgroundVideo')
  set backgroundVideo(ref: ElementRef<HTMLVideoElement> | undefined) {
    if (!ref) return;
    const video = ref.nativeElement;
    this.ngZone.runOutsideAngular(() => {
      video.defaultMuted = true;
      video.muted = true;
      void video.play()?.catch(() => undefined);
    });
  }

  isCompactViewport = typeof window !== 'undefined' && window.innerWidth < wideViewport;
  readonly showBackgroundVideo: boolean;
  currentLang = 'en';
  words: string[] = [];
  currentText = '';
  wordIndex = 0;
  charIndex = 0;
  readonly typingSpeed = 100;
  readonly erasingSpeed = 50;
  readonly pauseDuration = 1000;
  isErasing = false;

  private languageSubscription?: Subscription;
  private typingTimerIds: ReturnType<typeof setTimeout>[] = [];
  private destroyed = false;
  private readonly reduceMotion = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private resizeFrame: number | null = null;

  private readonly onWindowResize = (): void => {
    if (this.resizeFrame !== null) return;
    this.resizeFrame = window.requestAnimationFrame(() => {
      this.resizeFrame = null;
      const compact = window.innerWidth < wideViewport;
      if (compact !== this.isCompactViewport && !this.destroyed) {
        this.ngZone.run(() => this.isCompactViewport = compact);
      }
    });
  };

  constructor(
    private translationService: TranslationService,
    private ngZone: NgZone
  ) {
    this.showBackgroundVideo = !this.reduceMotion;
    this.languageSubscription = this.translationService.lang$.subscribe(lang => {
      this.currentLang = lang;
      this.words = lang === 'ar'
        ? ['مهندس واجهات أمامية', 'متخصص في Angular', 'مبتكر Openzero']
        : ['Frontend Engineer', 'Angular Specialist', 'Creator of Openzero'];
      this.wordIndex = 0;
      this.charIndex = 0;
      this.isErasing = false;
      this.clearTypingTimers();
      this.currentText = this.reduceMotion ? this.words[0] : '';
      if (!this.reduceMotion) this.typeEffect();
    });
  }

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => window.addEventListener('resize', this.onWindowResize, { passive: true }));
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.languageSubscription?.unsubscribe();
    this.clearTypingTimers();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onWindowResize);
      if (this.resizeFrame !== null) window.cancelAnimationFrame(this.resizeFrame);
    }
  }

  private scheduleTyping(callback: () => void, delay: number): void {
    const timerId = setTimeout(() => {
      const index = this.typingTimerIds.indexOf(timerId);
      if (index >= 0) this.typingTimerIds.splice(index, 1);
      if (!this.destroyed) callback();
    }, delay);
    this.typingTimerIds.push(timerId);
  }

  private clearTypingTimers(): void {
    this.typingTimerIds.forEach(timerId => clearTimeout(timerId));
    this.typingTimerIds = [];
  }

  typeEffect(): void {
    const currentWord = this.words[this.wordIndex];
    if (!currentWord) return;
    if (!this.isErasing) {
      this.currentText = currentWord.substring(0, this.charIndex + 1);
      this.charIndex++;
      if (this.charIndex === currentWord.length) {
        this.isErasing = true;
        this.scheduleTyping(() => this.typeEffect(), this.pauseDuration);
        return;
      }
    } else {
      this.currentText = currentWord.substring(0, this.charIndex - 1);
      this.charIndex--;
      if (this.charIndex === 0) {
        this.isErasing = false;
        this.wordIndex = (this.wordIndex + 1) % this.words.length;
      }
    }
    this.scheduleTyping(() => this.typeEffect(), this.isErasing ? this.erasingSpeed : this.typingSpeed);
  }

  /** Reserves space for the typing line so it never shifts the layout. */
  get longestWord(): string {
    return this.words.reduce((longest, word) => word.length > longest.length ? word : longest, '');
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
