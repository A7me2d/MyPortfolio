import { ChangeDetectionStrategy, Component, NgZone, OnInit, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterLink } from '@angular/router';
import * as Aos from 'aos';
import { HomeHeroComponent } from './home-hero/home-hero.component';
import { OpenzeroStoryComponent } from './openzero-story/openzero-story.component';
import { PortraitTiltDirective } from './portrait-tilt.directive';
import { TranslationService } from '../services/translation.service';
import { MeteorsComponent } from '../shared/meteors/meteors.component';
import { SocialLinksComponent } from '../shared/social-links/social-links.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [HomeHeroComponent, OpenzeroStoryComponent, SocialLinksComponent, PortraitTiltDirective, MeteorsComponent, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly translationService = inject(TranslationService);
  private readonly zone = inject(NgZone);
  currentLang = 'en';
  readonly highlights = [
    { icon: 'fa-brands fa-angular', text: 'home.storyParagraph2' },
    { icon: 'fa-solid fa-layer-group', text: 'home.storyParagraph3' },
    { icon: 'fa-solid fa-pen-ruler', text: 'home.storyParagraph4' },
    { icon: 'fa-solid fa-puzzle-piece', text: 'home.storyParagraph5' }
  ];

  constructor() {
    this.translationService.lang$.pipe(takeUntilDestroyed()).subscribe(lang => {
      this.currentLang = lang;
    });
  }

  ngOnInit(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
    if (typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.zone.runOutsideAngular(() => Aos.init());
    }
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
