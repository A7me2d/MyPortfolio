import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslationService } from '../services/translation.service';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('links to every page and to the contact email', () => {
    TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [
        provideRouter([]),
        {
          provide: TranslationService,
          useValue: { getTranslation: (key: string) => key === 'about.emailValue' ? 'me@example.com' : key }
        }
      ]
    });
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();

    const footer = fixture.nativeElement as HTMLElement;
    const pages = [...footer.querySelectorAll('nav[aria-label="footer.pages"] a')].map(link => link.getAttribute('href'));
    expect(pages).toEqual(['/home', '/about', '/projects', '/resume']);
    expect(footer.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe('mailto:me@example.com');
    expect(footer.textContent).toContain(String(new Date().getFullYear()));
  });
});
