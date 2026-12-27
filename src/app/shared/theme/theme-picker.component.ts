import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, viewChild } from '@angular/core';
import { TranslationService } from '../../services/translation.service';
import { THEMES, ThemeService } from './theme.service';

/** A palette button with a list of themes; inside the phone menu it is a plain row of colours. */
@Component({
  selector: 'app-theme-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'relative block' },
  templateUrl: './theme-picker.component.html'
})
export class ThemePickerComponent {
  readonly theme = inject(ThemeService);
  readonly themes = THEMES;
  isOpen = false;

  private readonly translations = inject(TranslationService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  @HostListener('document:click', ['$event.target'])
  @HostListener('focusout', ['$event.relatedTarget'])
  closeWhenOutside(target: EventTarget | null): void {
    // No target: the window itself lost focus, or the click landed on something that can't take it.
    if (target instanceof Node && !this.host.nativeElement.contains(target)) this.isOpen = false;
  }

  @HostListener('keydown.escape', ['$event'])
  closeWithEscape(event: Event): void {
    if (!this.isOpen) return;
    event.stopPropagation();
    this.isOpen = false;
    this.trigger().nativeElement.focus();
  }

  t(key: string): string {
    return this.translations.getTranslation(key);
  }
}
