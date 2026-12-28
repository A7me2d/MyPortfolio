import { ViewportScroller } from '@angular/common';
import { Component, NgZone, OnInit, inject } from '@angular/core';
import * as Aos from 'aos';
import { MeteorsComponent } from '../shared/meteors/meteors.component';
import { HomeClosingComponent } from './sections/home-closing/home-closing.component';
import { HomeHeroComponent } from './sections/home-hero/home-hero.component';
import { HomeStoryComponent } from './sections/home-story/home-story.component';
import { OpenzeroStoryComponent } from './sections/openzero-story/openzero-story.component';

/** Puts the sections of the Home page in order; each one looks after itself. */
@Component({
  selector: 'app-home',
  imports: [MeteorsComponent, HomeHeroComponent, OpenzeroStoryComponent, HomeStoryComponent, HomeClosingComponent],
  templateUrl: './home.component.html'
})
export class HomeComponent implements OnInit {
  private readonly viewportScroller = inject(ViewportScroller);
  private readonly zone = inject(NgZone);

  ngOnInit(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.zone.runOutsideAngular(() => Aos.init());
    }
  }
}
