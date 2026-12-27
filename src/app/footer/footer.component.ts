import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslationService } from '../services/translation.service';
import { SocialLinksComponent } from '../shared/social-links/social-links.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, RouterLinkActive, SocialLinksComponent],
  templateUrl: './footer.component.html'
})
export class FooterComponent {
  readonly currentYear = new Date().getFullYear();
  readonly pages = [
    { link: '/home', label: 'navbar.home' },
    { link: '/about', label: 'navbar.about' },
    { link: '/projects', label: 'navbar.projects' },
    { link: '/resume', label: 'navbar.resume' }
  ];

  constructor(private translationService: TranslationService) {}

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
