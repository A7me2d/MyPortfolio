import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { TranslationService } from '../services/translation.service';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  let fixture: ComponentFixture<AboutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AboutComponent],
      providers: [{
        provide: TranslationService,
        useValue: { lang$: new BehaviorSubject('en'), getCurrentLang: () => 'en', getTranslation: (key: string) => key }
      }]
    });
    fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  const status = () => (fixture.nativeElement as HTMLElement).querySelector('[role=status]')!.textContent!.trim();

  it('confirms a successful copy', async () => {
    spyOn(navigator.clipboard, 'writeText').and.resolveTo();
    await fixture.componentInstance.copyToClipboard('about.emailValue');
    fixture.detectChanges();

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('about.emailValue');
    expect(status()).toBe('about.copied');
  });

  it('says so when the browser refuses the copy', async () => {
    spyOn(navigator.clipboard, 'writeText').and.rejectWith(new Error('denied'));
    await fixture.componentInstance.copyToClipboard('about.emailValue');
    fixture.detectChanges();

    expect(status()).toBe('about.copyFailed');
  });

  it('filters the skills and marks the chosen filter', () => {
    const filters = [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('[role=group] button')];
    filters[2].click();
    fixture.detectChanges();

    expect(filters.map(button => button.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true']);
    expect(filters[0].parentElement!.nextElementSibling!.children.length).toBe(fixture.componentInstance.filteredSkills.length);
    expect(fixture.componentInstance.filteredSkills.every(skill => skill.category === 'backend')).toBeTrue();
  });
});
