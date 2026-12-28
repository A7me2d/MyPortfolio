import { Component } from '@angular/core';
import { TranslatePipe } from '../../../shared/i18n/translate.pipe';
import { PortraitCardComponent } from './portrait-card/portrait-card.component';

/** What Ahmed works on, beside a portrait. */
@Component({
  selector: 'app-home-story',
  imports: [TranslatePipe, PortraitCardComponent],
  templateUrl: './home-story.component.html',
  host: { class: 'block' }
})
export class HomeStoryComponent {
  readonly highlights = [
    { icon: 'fa-brands fa-angular', text: 'home.storyParagraph2' },
    { icon: 'fa-solid fa-layer-group', text: 'home.storyParagraph3' },
    { icon: 'fa-solid fa-pen-ruler', text: 'home.storyParagraph4' },
    { icon: 'fa-solid fa-puzzle-piece', text: 'home.storyParagraph5' }
  ];
}
