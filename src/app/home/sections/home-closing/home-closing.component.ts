import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from '../../../shared/button/button.directive';
import { TranslatePipe } from '../../../shared/i18n/translate.pipe';

/** The last words of the page and the way to the projects. */
@Component({
  selector: 'app-home-closing',
  imports: [RouterLink, ButtonDirective, TranslatePipe],
  templateUrl: './home-closing.component.html',
  host: { class: 'block' }
})
export class HomeClosingComponent {
  /** The second line answers the first from the other side of the page. */
  readonly lines = [
    { text: 'home.wowExperience', place: '' },
    { text: 'home.imagine', place: 'mt-6 self-end text-right rtl:text-left lg:mt-10' }
  ];
}
