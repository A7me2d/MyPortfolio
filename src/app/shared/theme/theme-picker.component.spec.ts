import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslationService } from '../../services/translation.service';
import { ThemePickerComponent } from './theme-picker.component';
import { THEMES } from './theme.service';

describe('ThemePickerComponent', () => {
  const root = document.documentElement;
  let saved: string | null;
  let fixture: ComponentFixture<ThemePickerComponent>;
  let page: HTMLElement;

  const create = () => {
    fixture = TestBed.createComponent(ThemePickerComponent);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    page = fixture.nativeElement;
  };
  const trigger = () => page.querySelector<HTMLButtonElement>('[aria-controls]')!;
  const choices = () => Array.from(page.querySelectorAll<HTMLButtonElement>('#theme-list button'));

  beforeEach(() => {
    saved = localStorage.getItem('preferredTheme');
    localStorage.removeItem('preferredTheme');
    TestBed.configureTestingModule({
      imports: [ThemePickerComponent],
      providers: [{ provide: TranslationService, useValue: { getTranslation: (key: string) => key } }]
    });
  });

  afterEach(() => {
    delete root.dataset['theme'];
    if (saved === null) localStorage.removeItem('preferredTheme');
    else localStorage.setItem('preferredTheme', saved);
  });

  it('applies the chosen theme, marks it and remembers it', () => {
    create();
    expect(root.dataset['theme']).toBe('midnight');

    choices()[THEMES.indexOf('rose')].click();
    fixture.detectChanges();
    expect(root.dataset['theme']).toBe('rose');
    expect(localStorage.getItem('preferredTheme')).toBe('rose');
    expect(choices().map(choice => choice.getAttribute('aria-pressed') === 'true')).toEqual(THEMES.map(theme => theme === 'rose'));
  });

  it('starts with the saved theme, or the default when the saved one no longer exists', () => {
    localStorage.setItem('preferredTheme', 'sunset');
    create();
    expect(root.dataset['theme']).toBe('sunset');

    TestBed.resetTestingModule();
    localStorage.setItem('preferredTheme', 'light');
    TestBed.configureTestingModule({ imports: [ThemePickerComponent] });
    create();
    expect(root.dataset['theme']).toBe('midnight');
  });

  it('closes with Escape, giving focus back, and with a click outside', () => {
    create();
    // The button is hidden on small screens, where it can't take focus: watch the call instead.
    const focus = spyOn(trigger(), 'focus');
    trigger().click();
    expect(fixture.componentInstance.isOpen).toBe(true);
    choices()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.isOpen).toBe(false);
    expect(focus).toHaveBeenCalled();

    trigger().click();
    document.body.click();
    expect(fixture.componentInstance.isOpen).toBe(false);
  });
});
