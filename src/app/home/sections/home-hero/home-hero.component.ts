import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslationService } from '../../../services/translation.service';
import { ButtonDirective } from '../../../shared/button/button.directive';
import { TranslatePipe } from '../../../shared/i18n/translate.pipe';
import { SocialLinksComponent } from '../../../shared/social-links/social-links.component';
import { GrainBlobComponent } from './grain-blob/grain-blob.component';
import { TypedWordsComponent } from './typed-words/typed-words.component';

@Component({
  selector: 'app-home-hero',
  imports: [RouterLink, ButtonDirective, TranslatePipe, SocialLinksComponent, GrainBlobComponent, TypedWordsComponent],
  templateUrl: './home-hero.component.html',
  host: { class: 'relative isolate block' }
})
export class HomeHeroComponent {
  private readonly translations = inject(TranslationService);
  private readonly language = toSignal(this.translations.lang$);

  readonly roles = computed(() => {
    this.language();
    return ['home.role1', 'home.role2', 'home.role3'].map(key => this.translations.getTranslation(key));
  });
}
