import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';
import { TranslationService } from '../services/translation.service';
import { MyprojectsComponent } from './myprojects.component';

describe('MyprojectsComponent', () => {
  let fixture: ComponentFixture<MyprojectsComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem('projectFilter');
    TestBed.configureTestingModule({
      imports: [MyprojectsComponent],
      providers: [{
        provide: TranslationService,
        useValue: { lang$: new BehaviorSubject('en'), getCurrentLang: () => 'en', getTranslation: (key: string) => key }
      }]
    });
    fixture = TestBed.createComponent(MyprojectsComponent);
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  afterEach(() => {
    fixture.destroy();
    document.body.style.overflow = '';
  });

  it('matches regardless of case or outer spaces and leaves the typed text alone', () => {
    const input = page.querySelector<HTMLInputElement>('input[type=search]')!;
    input.value = ' OpenZero ';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(input.value).toBe(' OpenZero ');
    expect(fixture.componentInstance.filteredProjects.length).toBeGreaterThan(0);
    expect(fixture.componentInstance.filteredProjects.length).toBeLessThan(fixture.componentInstance.projects.length);
  });

  it('gives page scrolling back when the visitor leaves with the popup open', () => {
    page.querySelector<HTMLButtonElement>('article button')!.click();
    expect(document.body.style.overflow).toBe('hidden');

    fixture.destroy();
    expect(document.body.style.overflow).toBe('');
  });

  it('names the popup after its project and shows the project pictures', () => {
    page.querySelector<HTMLButtonElement>('article button')!.click();
    fixture.detectChanges();

    const dialog = page.querySelector('[role=dialog]')!;
    const title = page.querySelector('#' + dialog.getAttribute('aria-labelledby'))!;
    expect(title.textContent).toBe('Openzero');
    expect(dialog.querySelectorAll('img').length).toBe(4);
  });
});
