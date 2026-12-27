import { TestBed } from '@angular/core/testing';
import { TranslationService } from '../services/translation.service';
import { SeeResumeComponent } from './see-resume.component';

describe('SeeResumeComponent', () => {
  function render(pdfViewer: boolean, wideScreenWithMouse: boolean): HTMLElement {
    spyOnProperty(navigator, 'pdfViewerEnabled').and.returnValue(pdfViewer);
    spyOn(window, 'matchMedia').and.returnValue({ matches: wideScreenWithMouse } as MediaQueryList);
    TestBed.configureTestingModule({
      imports: [SeeResumeComponent],
      providers: [{ provide: TranslationService, useValue: { getTranslation: (key: string) => key } }]
    });
    const fixture = TestBed.createComponent(SeeResumeComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('shows the PDF inside the page on a computer', () => {
    const page = render(true, true);
    expect(page.querySelector('iframe')).not.toBeNull();
    expect(page.querySelector('img')).toBeNull();
  });

  for (const [name, viewer, wide] of [['on phones', true, false], ['without a PDF viewer', false, true]] as const) {
    it(`links a picture of the first page to the file ${name}`, () => {
      const page = render(viewer, wide);
      expect(page.querySelector('iframe')).toBeNull();
      expect(page.querySelector('img')!.closest('a')!.getAttribute('href')).toBe('assets/image/Ahmed_Hany_cv.pdf');
    });
  }
});
