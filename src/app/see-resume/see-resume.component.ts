import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TranslationService } from '../services/translation.service';

@Component({
  selector: 'app-see-resume',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './see-resume.component.html'
})
export class SeeResumeComponent {
  /** When this file changes, update `assets/image/resume-page-1.webp` too: phones show it as the preview. */
  readonly resumeUrl = 'assets/image/Ahmed_Hany_cv.pdf';
  readonly viewerUrl: SafeResourceUrl;
  /** iPhones report a PDF viewer but show only the first page in a frame, so touch screens are left out too. */
  readonly showViewer = navigator.pdfViewerEnabled !== false && matchMedia('(min-width: 768px) and (hover: hover)').matches;

  constructor(sanitizer: DomSanitizer, private translationService: TranslationService) {
    // Page fitted to the width, thumbnails closed.
    this.viewerUrl = sanitizer.bypassSecurityTrustResourceUrl(this.resumeUrl + '#navpanes=0&view=FitH');
  }

  t(key: string): string {
    return this.translationService.getTranslation(key);
  }
}
