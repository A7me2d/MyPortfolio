import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import * as Aos from 'aos';
import { CommonModule, ViewportScroller } from '@angular/common';
import { TranslationService } from '../services/translation.service';
import { Subscription } from 'rxjs';
import type { OpenzeroFounderScene } from './openzero-founder.scene';



@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss', './homestyle2.scss', './homestyle3.scss']
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('openzeroStory') private openzeroStory?: ElementRef<HTMLElement>;
  @ViewChild('founderCanvas') private founderCanvas?: ElementRef<HTMLCanvasElement>;
  private founderScene?: OpenzeroFounderScene;
  private founderLoadAttempted = false;
  private founderProgress = 0;
  private founderChapter = 0;
  @ViewChild('backgroundVideo')
  set backgroundVideo(ref: ElementRef<HTMLVideoElement> | undefined) {
    if (!ref) return;

    const video = ref.nativeElement;
    this.ngZone.runOutsideAngular(() => {
      video.defaultMuted = true;
      video.muted = true;
      void video.play()?.catch(() => {
        // Keep the background fallback if the browser blocks autoplay.
      });
    });
  }

  isCompactViewport = typeof window !== 'undefined' && window.innerWidth <= 1120;
  words: string[] = [];
  currentText: string = '';
  wordIndex: number = 0;
  charIndex: number = 0;
  typingSpeed: number = 100;
  erasingSpeed: number = 50;
  pauseDuration: number = 1000;
  isErasing: boolean = false;
  currentLang: string = 'en';
  readonly showBackgroundVideo: boolean;
  private languageSubscription?: Subscription;
  private typingTimerIds: ReturnType<typeof setTimeout>[] = [];
  private destroyed = false;
  private readonly reduceMotion = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private parallaxElement?: HTMLElement;
  private scrollFrame: number | null = null;
  private resizeFrame: number | null = null;
  private tiltCard?: HTMLElement;
  private readonly onWindowScroll = (): void => {
    if (this.reduceMotion || this.scrollFrame !== null) return;

    this.scrollFrame = window.requestAnimationFrame(() => {
      this.scrollFrame = null;
      if (!this.destroyed) this.updateOpenzeroScene();
      if (!this.destroyed && this.parallaxElement) {
        this.parallaxElement.style.transform = `translateY(${window.scrollY * 0.5}px)`;
      }
    });
  };

  private updateOpenzeroScene(): void {
    const section = this.openzeroStory?.nativeElement;
    if (!section) return;

    const bounds = section.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;

    const distance = Math.max(1, bounds.height - window.innerHeight);
    const progress = Math.max(0, Math.min(1, -bounds.top / distance));
    const stepCount = section.querySelectorAll('.openzero-step').length;
    const step = String(Math.max(0, Math.min(stepCount - 1, Math.floor(progress * stepCount))));
    if (section.dataset['step'] !== step) section.dataset['step'] = step;
    section.style.setProperty('--story-progress', String(progress));
    this.founderProgress = progress;
    this.founderChapter = Number(step);
    this.renderFounder();
  }

  private renderFounder(): void {
    const canvas = this.founderCanvas?.nativeElement;
    if (!canvas || !canvas.clientWidth) return;
    if (this.founderScene) {
      if (this.founderScene.render(this.founderProgress, this.founderChapter)) {
        canvas.parentElement?.classList.add('has-founder-model');
      }
      return;
    }
    if (this.founderLoadAttempted) return;

    this.founderLoadAttempted = true;
    void import('./openzero-founder.scene').then(({ OpenzeroFounderScene }) => {
      if (this.destroyed) return;
      this.founderScene = new OpenzeroFounderScene(canvas);
      if (this.founderScene.render(this.founderProgress, this.founderChapter)) {
        canvas.parentElement?.classList.add('has-founder-model');
      }
    }).catch(() => {
      this.founderScene?.dispose();
      this.founderScene = undefined;
    });
  }
  private readonly onWindowResize = (): void => {
    if (this.resizeFrame !== null) return;

    this.resizeFrame = window.requestAnimationFrame(() => {
      this.resizeFrame = null;
      this.onWindowScroll();
      const isCompactViewport = window.innerWidth <= 1120;
      if (isCompactViewport !== this.isCompactViewport && !this.destroyed) {
        this.ngZone.run(() => {
          this.isCompactViewport = isCompactViewport;
        });
      }
    });
  };
  private readonly onTiltMove = (event: MouseEvent): void => {
    if (!this.tiltCard || this.reduceMotion) return;
    const rect = this.tiltCard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    this.tiltCard.style.transform = `rotateX(${(y / rect.height) * 12}deg) rotateY(${(x / rect.width) * 12}deg)`;
  };
  private readonly onTiltLeave = (): void => {
    if (this.tiltCard) this.tiltCard.style.transform = 'rotateX(0) rotateY(0)';
  };

  constructor(
    private viewportScroller: ViewportScroller,
    private translationService: TranslationService,
    private ngZone: NgZone
  ) {
    this.showBackgroundVideo = !this.reduceMotion;
    this.languageSubscription = this.translationService.lang$.subscribe(lang => {
      this.currentLang = lang;
      this.words = lang === 'ar'
        ? ['مطوّر Full-Stack متخصص في Angular', 'صانع Openzero']
        : ['Full-Stack Developer specializing in Angular', 'Creator of Openzero'];
      this.wordIndex = 0;
      this.charIndex = 0;
      this.isErasing = false;
      this.clearTypingTimers();
      this.currentText = this.reduceMotion ? this.words[0] : '';
      if (!this.reduceMotion) this.typeEffect();
    });
  }

  ngOnInit(): void {
    this.viewportScroller.scrollToPosition([0, 0]);

    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        if (!this.reduceMotion) Aos.init();
        this.parallaxElement = document.querySelector<HTMLElement>('.parallax-background') ?? undefined;
        window.addEventListener('scroll', this.onWindowScroll, { passive: true });
        window.addEventListener('resize', this.onWindowResize, { passive: true });
      });
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.founderScene?.dispose();
    this.clearAllTimers();
    this.languageSubscription?.unsubscribe();
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onWindowScroll);
      window.removeEventListener('resize', this.onWindowResize);
      if (this.scrollFrame !== null) window.cancelAnimationFrame(this.scrollFrame);
      if (this.resizeFrame !== null) window.cancelAnimationFrame(this.resizeFrame);
    }
    this.tiltCard?.removeEventListener('mousemove', this.onTiltMove);
    this.tiltCard?.removeEventListener('mouseleave', this.onTiltLeave);
  }

  private schedule(
    callback: () => void,
    delay: number,
    timers: ReturnType<typeof setTimeout>[]
  ): void {
    const timerId = setTimeout(() => {
      const index = timers.indexOf(timerId);
      if (index !== -1) timers.splice(index, 1);
      if (!this.destroyed) callback();
    }, delay);
    timers.push(timerId);
  }

  private clearTypingTimers(): void {
    this.typingTimerIds.forEach(timerId => clearTimeout(timerId));
    this.typingTimerIds = [];
  }

  private clearAllTimers(): void {
    this.clearTypingTimers();
  }

  typeEffect(): void {
    const currentWord = this.words[this.wordIndex];
    if (!this.isErasing) {
      this.currentText = currentWord.substring(0, this.charIndex + 1);
      this.charIndex++;
      if (this.charIndex === currentWord.length) {
        this.isErasing = true;
        this.schedule(() => this.typeEffect(), this.pauseDuration, this.typingTimerIds);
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
    this.schedule(
      () => this.typeEffect(),
      this.isErasing ? this.erasingSpeed : this.typingSpeed,
      this.typingTimerIds
    );
  }

  ngAfterViewInit(): void {
    if (!this.reduceMotion) this.ngZone.runOutsideAngular(this.onWindowScroll);
    const card = document.querySelector('.card') as HTMLElement | null;
    if (!card) return;

    this.tiltCard = card;
    if (this.reduceMotion) return;
    this.ngZone.runOutsideAngular(() => {
      card.addEventListener('mousemove', this.onTiltMove);
      card.addEventListener('mouseleave', this.onTiltLeave);
    });
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }


}
