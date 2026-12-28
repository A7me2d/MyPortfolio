import { Component } from '@angular/core';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { SocialLinksComponent } from '../../../../shared/social-links/social-links.component';
import { PortraitTiltDirective } from './portrait-tilt.directive';

/** The photo, which leans toward the cursor and shows a bar of social links. */
@Component({
  selector: 'app-portrait-card',
  imports: [TranslatePipe, SocialLinksComponent, PortraitTiltDirective],
  templateUrl: './portrait-card.component.html',
  host: { class: 'block' }
})
export class PortraitCardComponent {}
